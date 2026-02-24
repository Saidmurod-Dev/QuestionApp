"use client"
import { useState, useEffect, useRef } from 'react'
import { useRouter } from "next/navigation"
import { useAuth } from '../context/AuthContext'
import { useTests } from '../context/TestContext'
import { TestAttempt } from '../types/test'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { Checkbox } from '../components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group'
import { Label } from '../components/ui/label'
import { ArrowLeft, ArrowRight, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Alert, AlertDescription } from '../components/ui/alert'

export default function TestTaker({ testId }: { testId: string }) {
	const navigate = useRouter().push
	const { currentUser } = useAuth()
	const { getTest, addResult } = useTests()
	const test = getTest(testId!)

	if (!currentUser) {
		navigate('/login')
		return null
	}

	const [attempt, setAttempt] = useState<TestAttempt>(() => ({
		testId: testId!,
		answers: {},
		startTime: Date.now(),
		questionTimes: {},
		currentQuestionIndex: 0,
	}))

	const [timeLeft, setTimeLeft] = useState<number>(0)
	const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now())
	const [showFeedback, setShowFeedback] = useState<boolean>(false)
	const [isCorrect, setIsCorrect] = useState<boolean>(false)

	const timerRef = useRef<NodeJS.Timeout | null>(null)

	useEffect(() => {
		if (!test) {
			navigate('/')
			return
		}

		if (test.settings.timerEnabled) {
			setTimeLeft(test.settings.intervalPerQuestion)
			setQuestionStartTime(Date.now())
		}
	}, [test, navigate])

	useEffect(() => {
		if (!test || !test.settings.timerEnabled) return

		timerRef.current = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					handleNextQuestion()
					return test.settings.intervalPerQuestion
				}
				return prev - 1
			})
		}, 1000)

		return () => {
			if (timerRef.current) {
				clearInterval(timerRef.current)
			}
		}
	}, [attempt.currentQuestionIndex, test])

	if (!test) {
		return null
	}

	const currentQuestion = test.questions[attempt.currentQuestionIndex]
	const isLastQuestion = attempt.currentQuestionIndex === test.questions.length - 1
	const selectedAnswers = attempt.answers[currentQuestion?.id] || []

	const handleAnswerSelect = (answerId: string) => {
		if (showFeedback) return // Don't allow changes after showing feedback

		setAttempt((prev) => {
			const currentAnswers = prev.answers[currentQuestion.id] || []
			let newAnswers: string[]

			if (currentQuestion.answerType === 'single') {
				newAnswers = [answerId]
			} else {
				if (currentAnswers.includes(answerId)) {
					newAnswers = currentAnswers.filter((id) => id !== answerId)
				} else {
					newAnswers = [...currentAnswers, answerId]
				}
			}

			return {
				...prev,
				answers: {
					...prev.answers,
					[currentQuestion.id]: newAnswers,
				},
			}
		})
	}

	const checkAnswer = () => {
		const correctAnswerIds = currentQuestion.answers
			.filter((a) => a.isCorrect)
			.map((a) => a.id)
			.sort()
		const selectedAnswerIds = [...selectedAnswers].sort()

		const correct =
			correctAnswerIds.length === selectedAnswerIds.length &&
			correctAnswerIds.every((id, index) => id === selectedAnswerIds[index])

		setIsCorrect(correct)
		return correct
	}

	const recordQuestionTime = () => {
		const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
		setAttempt((prev) => ({
			...prev,
			questionTimes: {
				...prev.questionTimes,
				[currentQuestion.id]: timeSpent,
			},
		}))
	}

	const handleNextQuestion = () => {
		recordQuestionTime()

		if (test.settings.resultRule === 'after-each') {
			if (!showFeedback && selectedAnswers.length > 0) {
				checkAnswer()
				setShowFeedback(true)
				if (timerRef.current) {
					clearInterval(timerRef.current)
				}
				return
			}
		}

		if (isLastQuestion) {
			handleSubmitTest()
		} else {
			setAttempt((prev) => ({
				...prev,
				currentQuestionIndex: prev.currentQuestionIndex + 1,
			}))
			setShowFeedback(false)
			setQuestionStartTime(Date.now())
			if (test.settings.timerEnabled) {
				setTimeLeft(test.settings.intervalPerQuestion)
			}
		}
	}

	const handlePreviousQuestion = () => {
		if (attempt.currentQuestionIndex > 0) {
			recordQuestionTime()
			setAttempt((prev) => ({
				...prev,
				currentQuestionIndex: prev.currentQuestionIndex - 1,
			}))
			setShowFeedback(false)
			setQuestionStartTime(Date.now())
			if (test.settings.timerEnabled) {
				setTimeLeft(test.settings.intervalPerQuestion)
			}
		}
	}

	const handleSubmitTest = () => {
		recordQuestionTime()

		// Calculate results
		let earnedPoints = 0
		const answerDetails: any = {}

		test.questions.forEach((question) => {
			const selectedAnswerIds = (attempt.answers[question.id] || []).sort()
			const correctAnswerIds = question.answers
				.filter((a) => a.isCorrect)
				.map((a) => a.id)
				.sort()

			const correct =
				correctAnswerIds.length === selectedAnswerIds.length &&
				correctAnswerIds.every((id, index) => id === selectedAnswerIds[index])

			answerDetails[question.id] = {
				selected: selectedAnswerIds,
				correct: correctAnswerIds,
				isCorrect: correct,
				points: correct ? question.points : 0,
			}

			if (correct) {
				earnedPoints += question.points
			}
		})

		const totalPoints = test.questions.reduce((sum, q) => sum + q.points, 0)
		const passed = test.settings.testModeEnabled
			? earnedPoints >= test.settings.maxPoints
			: null

		const totalTime = Object.values(attempt.questionTimes).reduce((sum, t) => sum + t, 0)

		const result = {
			id: crypto.randomUUID(),
			testId: test.id,
			testTitle: test.title,
			userId: currentUser.id,
			userName: currentUser.fullName,
			userEmail: currentUser.email,
			totalPoints,
			earnedPoints,
			passed,
			answers: answerDetails,
			completedAt: new Date().toISOString(),
			totalTime,
		}

		addResult(result)
		navigate(`/test/${testId}/result/${result.id}`)
	}

	const progress = ((attempt.currentQuestionIndex + 1) / test.questions.length) * 100

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
			<div className="max-w-3xl mx-auto">
				<div className="flex justify-between items-center mb-6">
					<Button variant="outline" onClick={() => navigate('/')}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Exit Test
					</Button>
					{test.settings.timerEnabled && (
						<div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow">
							<Clock className="h-5 w-5 text-blue-600" />
							<span className="font-mono text-lg font-semibold">
								{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
							</span>
						</div>
					)}
				</div>

				<Card className="mb-4">
					<CardHeader>
						<div className="flex justify-between items-start mb-2">
							<div>
								<CardTitle className="text-2xl">{test.title}</CardTitle>
								<p className="text-gray-500 mt-1">
									Question {attempt.currentQuestionIndex + 1} of {test.questions.length}
								</p>
							</div>
							<div className="text-right">
								<div className="text-sm text-gray-500">Points</div>
								<div className="text-2xl font-bold text-blue-600">{currentQuestion?.points}</div>
							</div>
						</div>
						<Progress value={progress} className="h-2" />
					</CardHeader>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="text-xl">{currentQuestion?.text}</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{currentQuestion?.answerType === 'single' ? (
							<RadioGroup
								value={selectedAnswers[0] || ''}
								onValueChange={handleAnswerSelect}
								disabled={showFeedback}
							>
								<div className="space-y-2">
									{currentQuestion.answers.map((answer) => (
										<div
											key={answer.id}
											className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors ${selectedAnswers.includes(answer.id)
												? 'border-blue-500 bg-blue-50'
												: 'border-gray-200 hover:border-gray-300'
												} ${showFeedback && answer.isCorrect
													? 'border-green-500 bg-green-50'
													: ''
												} ${showFeedback && selectedAnswers.includes(answer.id) && !answer.isCorrect
													? 'border-red-500 bg-red-50'
													: ''
												}`}
										>
											<RadioGroupItem value={answer.id} id={answer.id} />
											<Label htmlFor={answer.id} className="flex-1 cursor-pointer">
												{answer.text}
											</Label>
											{showFeedback && answer.isCorrect && (
												<CheckCircle className="h-5 w-5 text-green-600" />
											)}
											{showFeedback && selectedAnswers.includes(answer.id) && !answer.isCorrect && (
												<XCircle className="h-5 w-5 text-red-600" />
											)}
										</div>
									))}
								</div>
							</RadioGroup>
						) : (
							<div className="space-y-2">
								{currentQuestion?.answers.map((answer) => (
									<div
										key={answer.id}
										className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors ${selectedAnswers.includes(answer.id)
											? 'border-blue-500 bg-blue-50'
											: 'border-gray-200 hover:border-gray-300'
											} ${showFeedback && answer.isCorrect
												? 'border-green-500 bg-green-50'
												: ''
											} ${showFeedback && selectedAnswers.includes(answer.id) && !answer.isCorrect
												? 'border-red-500 bg-red-50'
												: ''
											}`}
									>
										<Checkbox
											id={answer.id}
											checked={selectedAnswers.includes(answer.id)}
											onCheckedChange={() => handleAnswerSelect(answer.id)}
											disabled={showFeedback}
										/>
										<Label htmlFor={answer.id} className="flex-1 cursor-pointer">
											{answer.text}
										</Label>
										{showFeedback && answer.isCorrect && (
											<CheckCircle className="h-5 w-5 text-green-600" />
										)}
										{showFeedback && selectedAnswers.includes(answer.id) && !answer.isCorrect && (
											<XCircle className="h-5 w-5 text-red-600" />
										)}
									</div>
								))}
							</div>
						)}

						{showFeedback && (
							<Alert className={isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}>
								<AlertDescription className="flex items-center gap-2">
									{isCorrect ? (
										<>
											<CheckCircle className="h-5 w-5 text-green-600" />
											<span className="text-green-800 font-medium">Correct! You earned {currentQuestion.points} points.</span>
										</>
									) : (
										<>
											<XCircle className="h-5 w-5 text-red-600" />
											<span className="text-red-800 font-medium">Incorrect. No points earned.</span>
										</>
									)}
								</AlertDescription>
							</Alert>
						)}

						<div className="flex justify-between pt-4">
							<Button
								variant="outline"
								onClick={handlePreviousQuestion}
								disabled={attempt.currentQuestionIndex === 0}
							>
								<ArrowLeft className="mr-2 h-4 w-4" />
								Previous
							</Button>
							<Button onClick={handleNextQuestion} disabled={selectedAnswers.length === 0 && !showFeedback}>
								{showFeedback && test.settings.resultRule === 'after-each'
									? 'Continue'
									: isLastQuestion
										? 'Submit Test'
										: 'Next'}
								{!showFeedback && !isLastQuestion && <ArrowRight className="ml-2 h-4 w-4" />}
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}