import UserProfile from '@/src/pages/UserProfile'

export default async function User({ params }: { params: { userId: string } }) {
	const { userId } = await params;
	return <UserProfile userId={userId} />
}