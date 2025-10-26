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
import { motion, AnimatePresence } from 'framer-motion'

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
            Configure your AI model source. Use the built-in model or connect to a custom OpenAI-compatible API.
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
                setLocalConfig({ ...localConfig, mode: checked ? 'custom' : 'default' })
              }
            />
          </div>
          
          <AnimatePresence mode="wait">
            {localConfig.mode === 'custom' && (
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              >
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
              </motion.div>
            )}
            
            {localConfig.mode === 'default' && (
              <motion.div 
                className="p-4 rounded-md bg-muted"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              >
                <p className="text-sm text-muted-foreground">
                  Using the built-in GPT-4 model. No additional configuration needed.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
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
