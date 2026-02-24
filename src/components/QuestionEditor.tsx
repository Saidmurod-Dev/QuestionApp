import { useState } from 'react'
import { Question, Answer, AnswerType } from '../types/test'
import { Card, CardContent, CardHeader } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Button } from './ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Checkbox } from './ui/checkbox'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import {
	Trash2,
	Plus,
	ChevronUp,
	ChevronDown,
	GripVertical,
} from 'lucide-react'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from './ui/alert-dialog'

interface QuestionEditorProps {
	question: Question
	index: number
	totalQuestions: number
	onUpdate: (questionId: string, question: Question) => void
	onDelete: (questionId: string) => void
	onMove: (questionId: string, direction: 'up' | 'down') => void
}

export function QuestionEditor({
	question,
	index,
	totalQuestions,
	onUpdate,
	onDelete,
	onMove,
}: QuestionEditorProps) {
	const updateField = <K extends keyof Question>(field: K, value: Question[K]) => {
		onUpdate(question.id, { ...question, [field]: value })
	}

	const addAnswer = () => {
		const newAnswer: Answer = {
			id: crypto.randomUUID(),
			text: '',
			isCorrect: false,
		}
		updateField('answers', [...question.answers, newAnswer])
	}

	const updateAnswer = (answerId: string, updates: Partial<Answer>) => {
		const updatedAnswers = question.answers.map((a) =>
			a.id === answerId ? { ...a, ...updates } : a
		)
		updateField('answers', updatedAnswers)
	}

	const deleteAnswer = (answerId: string) => {
		updateField(
			'answers',
			question.answers.filter((a) => a.id !== answerId)
		)
	}

	const handleCorrectAnswerChange = (answerId: string, isCorrect: boolean) => {
		if (question.answerType === 'single') {
			// For single answer, uncheck all others
			const updatedAnswers = question.answers.map((a) => ({
				...a,
				isCorrect: a.id === answerId ? isCorrect : false,
			}))
			updateField('answers', updatedAnswers)
		} else {
			// For multiple answers, just update the specific answer
			updateAnswer(answerId, { isCorrect })
		}
	}

	const handleAnswerTypeChange = (type: AnswerType) => {
		if (type === 'single') {
			// When switching to single, keep only the first correct answer
			const firstCorrectIndex = question.answers.findIndex((a) => a.isCorrect)
			const updatedAnswers = question.answers.map((a, idx) => ({
				...a,
				isCorrect: firstCorrectIndex !== -1 ? idx === firstCorrectIndex : false,
			}))
			updateField('answers', updatedAnswers)
		}
		updateField('answerType', type)
	}

	return (
		<Card>
			<CardHeader className="pb-3">
				<div className="flex items-start gap-3">
					<div className="flex flex-col gap-1 mt-1">
						<Button
							variant="ghost"
							size="sm"
							className="h-6 w-6 p-0"
							disabled={index === 0}
							onClick={() => onMove(question.id, 'up')}
						>
							<ChevronUp className="h-4 w-4" />
						</Button>
						<Button
							variant="ghost"
							size="sm"
							className="h-6 w-6 p-0"
							disabled={index === totalQuestions - 1}
							onClick={() => onMove(question.id, 'down')}
						>
							<ChevronDown className="h-4 w-4" />
						</Button>
					</div>
					<GripVertical className="h-5 w-5 text-gray-400 mt-1" />
					<div className="flex-1 space-y-3">
						<div className="flex items-center gap-2">
							<span className="font-semibold text-lg">Question {index + 1}</span>
							<div className="flex gap-2 ml-auto">
								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button variant="outline" size="sm">
											<Trash2 className="h-4 w-4 text-red-600" />
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Delete Question</AlertDialogTitle>
											<AlertDialogDescription>
												Are you sure you want to delete this question? This action cannot be undone.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Cancel</AlertDialogCancel>
											<AlertDialogAction
												onClick={() => onDelete(question.id)}
												className="bg-red-600 hover:bg-red-700"
											>
												Delete
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</div>
						</div>
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="space-y-2 md:col-span-2">
						<Label htmlFor={`question-text-${question.id}`}>Question Text</Label>
						<Input
							id={`question-text-${question.id}`}
							placeholder="Enter your question"
							value={question.text}
							onChange={(e) => updateField('text', e.target.value)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor={`question-points-${question.id}`}>Points</Label>
						<Input
							id={`question-points-${question.id}`}
							type="number"
							min="0"
							value={question.points}
							onChange={(e) => updateField('points', parseInt(e.target.value) || 0)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor={`question-type-${question.id}`}>Answer Type</Label>
						<Select value={question.answerType} onValueChange={(v) => handleAnswerTypeChange(v as AnswerType)}>
							<SelectTrigger id={`question-type-${question.id}`}>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="single">Single Answer</SelectItem>
								<SelectItem value="multiple">Multiple Answers</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>

				<div className="space-y-3">
					<div className="flex justify-between items-center">
						<Label>Answers</Label>
						<Button variant="outline" size="sm" onClick={addAnswer}>
							<Plus className="h-4 w-4 mr-1" />
							Add Answer
						</Button>
					</div>

					{question.answers.length === 0 ? (
						<div className="text-center py-6 border-2 border-dashed rounded-md">
							<p className="text-gray-500 text-sm">No answers yet. Add an answer to get started.</p>
						</div>
					) : (
						<div className="space-y-2">
							{question.answers.map((answer, answerIndex) => (
								<div key={answer.id} className="flex items-center gap-2 p-3 border rounded-md bg-gray-50">
									<div className="flex items-center justify-center w-8">
										{question.answerType === 'single' ? (
											<RadioGroup
												value={answer.isCorrect ? answer.id : ''}
												onValueChange={(value) => handleCorrectAnswerChange(value, true)}

											>
												<RadioGroupItem value={answer.id} />
											</RadioGroup>
										) : (
											<Checkbox
												checked={answer.isCorrect}
												onCheckedChange={(checked) =>
													handleCorrectAnswerChange(answer.id, checked as boolean)
												}
											/>
										)}
									</div>
									<Input
										placeholder={`Answer ${answerIndex + 1}`}
										value={answer.text}
										onChange={(e) => updateAnswer(answer.id, { text: e.target.value })}
										className="flex-1 bg-white"
									/>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => deleteAnswer(answer.id)}
									>
										<Trash2 className="h-4 w-4 text-red-600" />
									</Button>
								</div>
							))}
						</div>
					)}
					{question.answers.length > 0 && (
						<p className="text-xs text-gray-500">
							{question.answerType === 'single'
								? 'Select the correct answer using the radio button'
								: 'Check all correct answers using the checkboxes'}
						</p>
					)}
				</div>
			</CardContent>
		</Card>
	)
}
