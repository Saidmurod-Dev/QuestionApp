import TestEditor from '@/src/pages/TextEditor'

export default async function EditPage(params: { testId: string }) {
	const { testId } = await params;
	return <TestEditor  testId={testId}/>
}