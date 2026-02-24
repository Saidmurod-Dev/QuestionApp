"use client"
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useTests } from '../context/TestContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { PlusCircle, Edit, Trash2, Play, BarChart3, Users, UserCircle, FileText } from 'lucide-react';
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
} from '../components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function Dashboard() {
    const navigate = useRouter().push;
    const { currentUser } = useAuth();
    const { getUserTests, getPublicTests, deleteTest } = useTests();

    if (!currentUser) {
        navigate('/login');
        return null;
    }

    const myTests = getUserTests(currentUser.id);
    const publicTests = getPublicTests(currentUser.id);

    const handleCreateTest = () => {
        const newTestId = crypto.randomUUID();
        navigate(`/test/${newTestId}/edit`);
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900">Test Creator</h1>
                        <p className="text-gray-600 mt-2">Welcome back, {currentUser.fullName}</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => navigate('/users')}>
                            <Users className="mr-2 h-5 w-5" />
                            Users
                        </Button>
                        <Button variant="outline" onClick={() => navigate('/profile')}>
                            <UserCircle className="mr-2 h-5 w-5" />
                            Profile
                        </Button>
                        <Button onClick={handleCreateTest} size="lg">
                            <PlusCircle className="mr-2 h-5 w-5" />
                            Create New Test
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="my-tests" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="my-tests">My Tests ({myTests.length})</TabsTrigger>
                        <TabsTrigger value="public-tests">Public Tests ({publicTests.length})</TabsTrigger>
                    </TabsList>

                    <TabsContent value="my-tests">
                        {myTests.length === 0 ? (
                            <Card className="border-dashed border-2">
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <div className="rounded-full bg-blue-100 p-6 mb-4">
                                        <PlusCircle className="h-12 w-12 text-blue-600" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">No tests yet</h3>
                                    <p className="text-gray-500 mb-4">Get started by creating your first test</p>
                                    <Button onClick={handleCreateTest}>Create Test</Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {myTests.map((test) => (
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
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">Visibility:</span>
                                                    <span className="font-medium capitalize">{test.settings.visibility}</span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 mb-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => navigate(`/test/${test.id}/take`)}
                                                >
                                                    <Play className="mr-1 h-4 w-4" />
                                                    Take
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => navigate(`/test/${test.id}/edit`)}
                                                >
                                                    <Edit className="mr-1 h-4 w-4" />
                                                    Edit
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Delete Test</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Are you sure you want to delete "{test.title || 'this test'}"? This action
                                                                cannot be undone.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteTest(test.id)}
                                                                className="bg-red-600 hover:bg-red-700"
                                                            >
                                                                Delete
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>

                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="w-full"
                                                onClick={() => navigate(`/test/${test.id}/results`)}
                                            >
                                                <BarChart3 className="mr-1 h-4 w-4" />
                                                View Results
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="public-tests">
                        {publicTests.length === 0 ? (
                            <Card className="border-dashed border-2">
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                    <h3 className="text-xl font-semibold mb-2">No public tests available</h3>
                                    <p className="text-gray-500 mb-4">Other users haven't shared any public tests yet</p>
                                    <Button onClick={() => navigate('/users')}>
                                        <Users className="mr-2 h-4 w-4" />
                                        Browse Users
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {publicTests.map((test) => (
                                    <Card key={test.id} className="hover:shadow-lg transition-shadow">
                                        <CardHeader>
                                            <CardTitle className="line-clamp-1">{test.title || 'Untitled Test'}</CardTitle>
                                            <CardDescription className="line-clamp-2">
                                                {test.description || 'No description'}
                                            </CardDescription>
                                            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                                                <UserCircle className="h-4 w-4" />
                                                <span>by {test.ownerName}</span>
                                            </div>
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
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}