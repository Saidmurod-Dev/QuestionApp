import { useState, useEffect } from 'react'
import { useRouter } from "next/navigation"
import { useAuth } from '../context/AuthContext'
import { useTests } from '../context/TestContext'
import { Test, Question, Answer, TestSettings } from '../types/test'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Label } from '../components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { ArrowLeft, Save } from 'lucide-react'
import { QuestionEditor } from '../components/QuestionEditor'
import { TestSettingsPanel } from '../components/TestSettingsPanel'
import { toast } from 'sonner'

export default function TestEditor({ testId }: { testId: string }) {
	const navigate = useRouter().push;
	const { currentUser } = useAuth()
	const { getTest, addTest, updateTest } = useTests()

	if (!currentUser) {
		navigate('/login')
		return null
	}

	const [test, setTest] = useState<Test>(() => {
		const existing = testId ? getTest(testId) : null
		if (existing) {
			// Check if user owns this test
			if (existing.ownerId !== currentUser.id) {
				navigate('/')
				return null as any
			}
			return existing
		}

		return {
			id: testId || crypto.randomUUID(),
			title: '',
			description: '',
			questions: [],
			settings: {
				visibility: 'private',
				testModeEnabled: false,
				maxPoints: 0,
				resultRule: 'after-all',
				timerEnabled: false,
				intervalPerQuestion: 60,
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
			ownerId: currentUser.id,
			ownerName: currentUser.fullName,
		}
	})

	const handleSave = () => {
		const updatedTest = {
			...test,
			updatedAt: new Date().toISOString(),
		}

		const existing = testId ? getTest(testId) : null
		if (existing) {
			updateTest(testId!, updatedTest)
			toast.success('Test updated successfully')
		} else {
			addTest(updatedTest)
			toast.success('Test created successfully')
		}
		setTest(updatedTest)
	}

	const updateTestField = <K extends keyof Test>(field: K, value: Test[K]) => {
		setTest((prev) => ({ ...prev, [field]: value }))
	}

	const updateSettings = (settings: TestSettings) => {
		setTest((prev) => ({ ...prev, settings }))
	}

	const addQuestion = () => {
		const newQuestion: Question = {
			id: crypto.randomUUID(),
			text: '',
			points: 1,
			answerType: 'single',
			answers: [],
		}
		setTest((prev) => ({
			...prev,
			questions: [...prev.questions, newQuestion],
		}))
	}

	const updateQuestion = (questionId: string, updatedQuestion: Question) => {
		setTest((prev) => ({
			...prev,
			questions: prev.questions.map((q) => (q.id === questionId ? updatedQuestion : q)),
		}))
	}

	const deleteQuestion = (questionId: string) => {
		setTest((prev) => ({
			...prev,
			questions: prev.questions.filter((q) => q.id !== questionId),
		}))
	}

	const moveQuestion = (questionId: string, direction: 'up' | 'down') => {
		setTest((prev) => {
			const index = prev.questions.findIndex((q) => q.id === questionId)
			if (index === -1) return prev
			if (direction === 'up' && index === 0) return prev
			if (direction === 'down' && index === prev.questions.length - 1) return prev

			const newQuestions = [...prev.questions]
			const targetIndex = direction === 'up' ? index - 1 : index + 1;
			[newQuestions[index], newQuestions[targetIndex]] = [
				newQuestions[targetIndex],
				newQuestions[index],
			]

			return { ...prev, questions: newQuestions }
		})
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
			<div className="max-w-5xl mx-auto">
				<div className="flex justify-between items-center mb-6">
					<Button variant="outline" onClick={() => navigate('/')}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Button>
					<Button onClick={handleSave}>
						<Save className="mr-2 h-4 w-4" />
						Save Test
					</Button>
				</div>

				<Tabs defaultValue="details" className="space-y-6">
					<TabsList className="grid w-full grid-cols-3">
						<TabsTrigger value="details">Test Details</TabsTrigger>
						<TabsTrigger value="questions">Questions</TabsTrigger>
						<TabsTrigger value="settings">Settings</TabsTrigger>
					</TabsList>

					<TabsContent value="details">
						<Card>
							<CardHeader>
								<CardTitle>Test Information</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="title">Title</Label>
									<Input
										id="title"
										placeholder="Enter test title"
										value={test.title}
										onChange={(e) => updateTestField('title', e.target.value)}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="description">Description</Label>
									<Textarea
										id="description"
										placeholder="Enter test description"
										value={test.description}
										onChange={(e) => updateTestField('description', e.target.value)}
										rows={4}
									/>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="questions">
						<div className="space-y-4">
							<div className="flex justify-between items-center">
								<h2 className="text-2xl font-bold">Questions ({test.questions.length})</h2>
								<Button onClick={addQuestion}>Add Question</Button>
							</div>

							{test.questions.length === 0 ? (
								<Card className="border-dashed border-2">
									<CardContent className="flex flex-col items-center justify-center py-12">
										<h3 className="text-xl font-semibold mb-2">No questions yet</h3>
										<p className="text-gray-500 mb-4">Add your first question to get started</p>
										<Button onClick={addQuestion}>Add Question</Button>
									</CardContent>
								</Card>
							) : (
								<div className="space-y-4">
									{test.questions.map((question, index) => (
										<QuestionEditor
											key={question.id}
											question={question}
											index={index}
											totalQuestions={test.questions.length}
											onUpdate={updateQuestion}
											onDelete={deleteQuestion}
											onMove={moveQuestion}
										/>
									))}
								</div>
							)}
						</div>
					</TabsContent>

					<TabsContent value="settings">
						<TestSettingsPanel settings={test.settings} onUpdate={updateSettings} />
					</TabsContent>
				</Tabs>
			</div>
		</div>
	)
}