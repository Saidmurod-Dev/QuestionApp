import { TestSettings, Visibility, ResultRule } from '../types/test'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { Switch } from './ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface TestSettingsPanelProps {
	settings: TestSettings
	onUpdate: (settings: TestSettings) => void
}

export function TestSettingsPanel({ settings, onUpdate }: TestSettingsPanelProps) {
	const updateField = <K extends keyof TestSettings>(field: K, value: TestSettings[K]) => {
		onUpdate({ ...settings, [field]: value })
	}

	return (
		<div className="space-y-4">
			<Card>
				<CardHeader>
					<CardTitle>Visibility</CardTitle>
					<CardDescription>Control who can access this test</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-2">
						<Label htmlFor="visibility">Access Level</Label>
						<Select
							value={settings.visibility}
							onValueChange={(v) => updateField('visibility', v as Visibility)}
						>
							<SelectTrigger id="visibility">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="private">Private - Only you</SelectItem>
								<SelectItem value="public">Public - Anyone with link</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Test Mode</CardTitle>
					<CardDescription>Configure pass/fail criteria</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex items-center justify-between">
						<div className="space-y-0.5">
							<Label htmlFor="test-mode">Enable Test Mode</Label>
							<p className="text-sm text-gray-500">Calculate pass/fail based on score</p>
						</div>
						<Switch
							id="test-mode"
							checked={settings.testModeEnabled}
							onCheckedChange={(checked) => updateField('testModeEnabled', checked)}
						/>
					</div>

					{settings.testModeEnabled && (
						<div className="space-y-2 pt-2 border-t">
							<Label htmlFor="max-points">Maximum Points to Pass</Label>
							<Input
								id="max-points"
								type="number"
								min="0"
								value={settings.maxPoints}
								onChange={(e) => updateField('maxPoints', parseInt(e.target.value) || 0)}
							/>
							<p className="text-xs text-gray-500">
								Users need to score at least this many points to pass
							</p>
						</div>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Result Display</CardTitle>
					<CardDescription>When to show correct answers</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-2">
						<Label htmlFor="result-rule">Show Results</Label>
						<Select
							value={settings.resultRule}
							onValueChange={(v) => updateField('resultRule', v as ResultRule)}
						>
							<SelectTrigger id="result-rule">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="after-each">After Each Question</SelectItem>
								<SelectItem value="after-all">After All Questions</SelectItem>
							</SelectContent>
						</Select>
						<p className="text-xs text-gray-500">
							{settings.resultRule === 'after-each'
								? 'Users see if they answered correctly immediately after each question'
								: 'Users see all results only after completing the entire test'}
						</p>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Timer Settings</CardTitle>
					<CardDescription>Control test timing</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex items-center justify-between">
						<div className="space-y-0.5">
							<Label htmlFor="timer-enabled">Enable Timer</Label>
							<p className="text-sm text-gray-500">Track time spent on each question</p>
						</div>
						<Switch
							id="timer-enabled"
							checked={settings.timerEnabled}
							onCheckedChange={(checked) => updateField('timerEnabled', checked)}
						/>
					</div>

					{settings.timerEnabled && (
						<div className="space-y-2 pt-2 border-t">
							<Label htmlFor="interval">Time Limit Per Question (seconds)</Label>
							<Input
								id="interval"
								type="number"
								min="1"
								value={settings.intervalPerQuestion}
								onChange={(e) => updateField('intervalPerQuestion', parseInt(e.target.value) || 60)}
							/>
							<p className="text-xs text-gray-500">
								Time limit for answering each question. Timer will auto-advance when time runs out.
							</p>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	)
}
