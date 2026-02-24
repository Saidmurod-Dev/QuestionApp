"use client"
import { useRouter } from "next/navigation"
import { useTests } from '../context/TestContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { ArrowLeft, CheckCircle, XCircle, Trophy, Clock, Target } from 'lucide-react'
import { Badge } from '../components/ui/badge'

export default function TestResult({ testId, resultId }: { testId: string; resultId: string }) {
	const navigate = useRouter().push;
	const { getTest, results } = useTests()

	const test = getTest(testId!)
	const result = results.find((r) => r.id === resultId)

	if (!test || !result) {
		return (
			<div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
				<div className="max-w-3xl mx-auto">
					<Card>
						<CardContent className="py-12 text-center">
							<p className="text-gray-500">Result not found</p>
							<Button className="mt-4" onClick={() => navigate('/')}>
								Back to Dashboard
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>
		)
	}

	const percentage = (result.earnedPoints / result.totalPoints) * 100

	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${mins}:${secs.toString().padStart(2, '0')}`
	}

	return (
		<div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
			<div className="max-w-4xl mx-auto">
				<div className="flex justify-between items-center mb-6">
					<Button variant="outline" onClick={() => navigate('/')}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Button>
					<Button onClick={() => navigate(`/test/${testId}/take`)}>
						Retake Test
					</Button>
				</div>

				<Card className="mb-6">
					<CardHeader>
						<CardTitle className="text-3xl text-center">{result.testTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-center space-y-6">
							{result.passed !== null && (
								<div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-linear-to-r from-blue-500 to-indigo-600 text-white">
									<Trophy className="h-8 w-8" />
									<span className="text-2xl font-bold">
										{result.passed ? 'PASSED' : 'FAILED'}
									</span>
								</div>
							)}

							<div className="space-y-2">
								<div className="text-6xl font-bold text-blue-600">
									{result.earnedPoints} / {result.totalPoints}
								</div>
								<div className="text-gray-500">Points Earned</div>
							</div>

							<Progress value={percentage} className="h-4" />

							<div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
								<div className="bg-white p-4 rounded-lg shadow">
									<div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
										<Target className="h-5 w-5" />
										<span className="text-sm">Score</span>
									</div>
									<div className="text-2xl font-bold text-center">{percentage.toFixed(1)}%</div>
								</div>

								<div className="bg-white p-4 rounded-lg shadow">
									<div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
										<CheckCircle className="h-5 w-5" />
										<span className="text-sm">Correct</span>
									</div>
									<div className="text-2xl font-bold text-center text-green-600">
										{Object.values(result.answers).filter((a: any) => a.isCorrect).length}
									</div>
								</div>

								<div className="bg-white p-4 rounded-lg shadow">
									<div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
										<Clock className="h-5 w-5" />
										<span className="text-sm">Time</span>
									</div>
									<div className="text-2xl font-bold text-center">{formatTime(result.totalTime)}</div>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Question Breakdown</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{test.questions.map((question, index) => {
							const answerDetails = result.answers[question.id]
							const isCorrect = answerDetails?.isCorrect || false

							return (
								<div
									key={question.id}
									className={`p-4 rounded-lg border-2 ${isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
										}`}
								>
									<div className="flex items-start gap-3">
										<div className="shrink-0 mt-1">
											{isCorrect ? (
												<CheckCircle className="h-6 w-6 text-green-600" />
											) : (
												<XCircle className="h-6 w-6 text-red-600" />
											)}
										</div>
										<div className="flex-1">
											<div className="flex items-start justify-between mb-2">
												<div className="font-medium">
													Question {index + 1}: {question.text}
												</div>
												<Badge variant={isCorrect ? 'default' : 'secondary'}>
													{answerDetails?.points || 0} / {question.points} pts
												</Badge>
											</div>

											<div className="space-y-2 mt-3">
												{question.answers.map((answer) => {
													const wasSelected = answerDetails?.selected.includes(answer.id)
													const isCorrectAnswer = answer.isCorrect

													return (
														<div
															key={answer.id}
															className={`flex items-center gap-2 px-3 py-2 rounded ${isCorrectAnswer
																? 'bg-green-100 border border-green-300'
																: wasSelected
																	? 'bg-red-100 border border-red-300'
																	: 'bg-white border border-gray-200'
																}`}
														>
															<div className="flex-1">{answer.text}</div>
															{isCorrectAnswer && (
																<Badge variant="default" className="bg-green-600">
																	Correct
																</Badge>
															)}
															{wasSelected && !isCorrectAnswer && (
																<Badge variant="secondary" className="bg-red-600 text-white">
																	Your Answer
																</Badge>
															)}
															{wasSelected && isCorrectAnswer && (
																<Badge variant="default" className="bg-green-600">
																	Your Answer
																</Badge>
															)}
														</div>
													)
												})}
											</div>
										</div>
									</div>
								</div>
							)
						})}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
