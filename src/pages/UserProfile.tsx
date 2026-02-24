"use client"
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { useTests } from '../context/TestContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { ArrowLeft, User, Play, FileText } from 'lucide-react'

export default function UserProfile({ userId }: { userId: string }) {
	const navigate = useRouter().push;
	const { currentUser, getUserProfile } = useAuth()
	const { getUserTests } = useTests()

	if (!currentUser) {	
		navigate('/login')
		return null
	}

	const profile = getUserProfile(userId!)
	const userTests = getUserTests(userId!).filter((t) => t.settings.visibility === 'public')

	if (!profile) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
				<div className="max-w-3xl mx-auto">
					<Card>
						<CardContent className="py-12 text-center">
							<p className="text-gray-500">User not found</p>
							<Button className="mt-4" onClick={() => navigate('/users')}>
								Back to Users
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
			<div className="max-w-5xl mx-auto">
				<div className="mb-6">
					<Button variant="outline" onClick={() => navigate('/users')}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Users
					</Button>
				</div>

				<Card className="mb-6">
					<CardHeader>
						<div className="flex items-center gap-4">
							<div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
								<User className="h-8 w-8 text-white" />
							</div>
							<div>
								<CardTitle className="text-2xl">{profile.fullName}</CardTitle>
								<CardDescription className="text-base">{profile.email}</CardDescription>
							</div>
						</div>
					</CardHeader>
				</Card>

				<div className="mb-4">
					<h2 className="text-2xl font-bold text-gray-900">Public Tests ({userTests.length})</h2>
					<p className="text-gray-600 mt-1">Tests shared by {profile.fullName}</p>
				</div>

				{userTests.length === 0 ? (
					<Card className="border-dashed border-2">
						<CardContent className="flex flex-col items-center justify-center py-12">
							<FileText className="h-12 w-12 text-gray-400 mb-4" />
							<h3 className="text-xl font-semibold mb-2">No public tests</h3>
							<p className="text-gray-500">This user hasn't shared any public tests yet</p>
						</CardContent>
					</Card>
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{userTests.map((test) => (
							<Card key={test.id} className="hover:shadow-lg transition-shadow">
								<CardHeader>
									<CardTitle className="line-clamp-1">{test.title || 'Untitled Test'}</CardTitle>
									<CardDescription className="line-clamp-2">
										{test.description || 'No description'}
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="space-y-2 mb-4">
										<div className="flex justify-between text-sm">
											<span className="text-gray-500">Questions:</span>
											<span className="font-medium">{test.questions.length}</span>
										</div>
										<div className="flex justify-between text-sm">
											<span className="text-gray-500">Total Points:</span>
											<span className="font-medium">
												{test.questions.reduce((sum, q) => sum + q.points, 0)}
											</span>
										</div>
										{test.settings.timerEnabled && (
											<div className="flex justify-between text-sm">
												<span className="text-gray-500">Time per Q:</span>
												<span className="font-medium">{test.settings.intervalPerQuestion}s</span>
											</div>
										)}
									</div>

									<Button
										className="w-full"
										onClick={() => navigate(`/test/${test.id}/take`)}
									>
										<Play className="mr-2 h-4 w-4" />
										Take Test
									</Button>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
