import TestTaker from '@/src/pages/TestTaker'

export default function TakePage({ testId }: { testId: string }){
	return <TestTaker testId={testId}/>
}