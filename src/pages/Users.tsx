"use client"
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { ArrowLeft, User, FileText } from 'lucide-react'

export default function Users() {
	const navigate = useRouter().push;
	const { currentUser, getAllUserProfiles } = useAuth()

	if (!currentUser) {
		navigate('/login')
		return null
	}

	const userProfiles = getAllUserProfiles()

	return (
		<div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
			<div className="max-w-5xl mx-auto">
				<div className="flex justify-between items-center mb-6">
					<div>
						<Button variant="outline" onClick={() => navigate('/')}>
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Dashboard
						</Button>
					</div>
				</div>

				<div className="mb-6">
					<h1 className="text-3xl font-bold text-gray-900">Other Users</h1>
					<p className="text-gray-600 mt-2">Browse users and their public tests</p>
				</div>

				{userProfiles.length === 0 ? (
					<Card className="border-dashed border-2">
						<CardContent className="flex flex-col items-center justify-center py-12">
							<User className="h-12 w-12 text-gray-400 mb-4" />
							<h3 className="text-xl font-semibold mb-2">No other users yet</h3>
							<p className="text-gray-500">When other users register, they will appear here</p>
						</CardContent>
					</Card>
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{userProfiles.map((profile) => (
							<Card key={profile.id} className="hover:shadow-lg transition-shadow">
								<CardHeader>
									<div className="flex items-center gap-3 mb-2">
										<div className="w-12 h-12 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
											<User className="h-6 w-6 text-white" />
										</div>
										<div className="flex-1">
											<CardTitle className="text-lg">{profile.fullName}</CardTitle>
											<CardDescription className="text-sm">{profile.email}</CardDescription>
										</div>
									</div>
								</CardHeader>
								<CardContent>
									<div className="space-y-3">
										<div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
											<div className="flex items-center gap-2">
												<FileText className="h-5 w-5 text-blue-600" />
												<span className="text-sm font-medium">Public Tests</span>
											</div>
											<span className="text-lg font-bold text-blue-600">
												{profile.publicTestCount}
											</span>
										</div>

										<Button
											variant="outline"
											className="w-full"
											onClick={() => navigate(`/user/${profile.id}`)}
										>
											View Profile
										</Button>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
