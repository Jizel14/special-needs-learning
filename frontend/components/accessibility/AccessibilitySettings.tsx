'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Volume2, Type, Eye, Keyboard } from 'lucide-react';

export function AccessibilitySettings() {
  const [settings, setSettings] = useState({
    fontSize: 'medium',
    colorScheme: 'default',
    pace: 'normal',
    dyslexicFont: false,
    textToSpeech: false,
    highContrast: false
  });

  useEffect(() => {
    // Load settings from localStorage
    const saved = localStorage.getItem('accessibility-settings');
    if (saved) {
      setSettings(JSON.parse(saved));
      applySettings(JSON.parse(saved));
    }
  }, []);

  const applySettings = (newSettings: typeof settings) => {
    const root = document.documentElement;
    
    // Font size
    root.style.fontSize = newSettings.fontSize === 'small' ? '14px' : 
                         newSettings.fontSize === 'large' ? '20px' : '16px';
    
    // Color scheme
    if (newSettings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Dyslexic font
    if (newSettings.dyslexicFont) {
      root.classList.add('dyslexic-font');
    } else {
      root.classList.remove('dyslexic-font');
    }
  };

  const updateSetting = (key: keyof typeof settings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('accessibility-settings', JSON.stringify(newSettings));
    applySettings(newSettings);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Accessibility Settings
        </CardTitle>
        <CardDescription>
          Customize your experience to suit your needs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Type className="w-4 h-4" />
            Font Size
          </Label>
          <Select
            value={settings.fontSize}
            onValueChange={(value) => updateSetting('fontSize', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Color Scheme
          </Label>
          <Select
            value={settings.colorScheme}
            onValueChange={(value) => updateSetting('colorScheme', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="high-contrast">High Contrast</SelectItem>
              <SelectItem value="sensory-friendly">Sensory Friendly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            Learning Pace
          </Label>
          <Select
            value={settings.pace}
            onValueChange={(value) => updateSetting('pace', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="slow">Slow</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="fast">Fast</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="dyslexic-font" className="flex items-center gap-2">
            <Type className="w-4 h-4" />
            OpenDyslexic Font
          </Label>
          <Switch
            id="dyslexic-font"
            checked={settings.dyslexicFont}
            onCheckedChange={(checked) => updateSetting('dyslexicFont', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="text-to-speech" className="flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            Text to Speech
          </Label>
          <Switch
            id="text-to-speech"
            checked={settings.textToSpeech}
            onCheckedChange={(checked) => updateSetting('textToSpeech', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="high-contrast" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            High Contrast Mode
          </Label>
          <Switch
            id="high-contrast"
            checked={settings.highContrast}
            onCheckedChange={(checked) => updateSetting('highContrast', checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
}

