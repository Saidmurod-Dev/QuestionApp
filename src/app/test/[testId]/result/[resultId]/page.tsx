import TestResult from '@/src/pages/TestResult'

export default function ResultId(params: { testId: string, resultId: string }){
	return <TestResult testId={params.testId} resultId={params.resultId}/>
}