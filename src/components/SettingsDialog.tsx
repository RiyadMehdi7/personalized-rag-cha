import { useState } from 'react'
import { ModelConfig } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  config: ModelConfig
  onSave: (config: ModelConfig) => void
}

export function SettingsDialog({
  open,
  onOpenChange,
  config,
  onSave
}: SettingsDialogProps) {
  const [localConfig, setLocalConfig] = useState<ModelConfig>(config)
  
  const handleSave = () => {
    if (localConfig.mode === 'custom') {
      if (!localConfig.customEndpoint || !localConfig.customApiKey) {
        toast.error('Please provide both endpoint and API key for custom mode')
        return
      }
    }
    onSave(localConfig)
    toast.success('Settings saved successfully')
    onOpenChange(false)
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Model Settings</DialogTitle>
          <DialogDescription>
            Configure your AI model source. Use Spark's built-in model or connect to a custom OpenAI-compatible API.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="mode-switch" className="text-sm font-medium">
                Use Custom API
              </Label>
              <p className="text-sm text-muted-foreground">
                Connect to OpenAI, local models (Ollama, LM Studio), or other providers
              </p>
            </div>
            <Switch
              id="mode-switch"
              checked={localConfig.mode === 'custom'}
              onCheckedChange={(checked) =>
                setLocalConfig({ ...localConfig, mode: checked ? 'custom' : 'spark' })
              }
            />
          </div>
          
          {localConfig.mode === 'custom' && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-2">
                <Label htmlFor="endpoint">API Endpoint</Label>
                <Input
                  id="endpoint"
                  placeholder="https://api.openai.com/v1/chat/completions"
                  value={localConfig.customEndpoint || ''}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, customEndpoint: e.target.value })
                  }
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  For Ollama: http://localhost:11434/v1/chat/completions
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key</Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="sk-..."
                  value={localConfig.customApiKey || ''}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, customApiKey: e.target.value })
                  }
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  For local models, you can use any string (e.g., "local")
                </p>
              </div>
            </div>
          )}
          
          {localConfig.mode === 'spark' && (
            <div className="p-4 rounded-md bg-muted animate-fade-in">
              <p className="text-sm text-muted-foreground">
                Using Spark's built-in GPT-4 model. No additional configuration needed.
              </p>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
