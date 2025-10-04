import React from 'react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useTickerSettings } from '@/contexts/TickerSettingsContext';

interface TickerOptionsProps {
  showResetButton?: boolean;
  className?: string;
}

export const TickerOptions: React.FC<TickerOptionsProps> = ({ 
  showResetButton = false,
  className = "" 
}) => {
  const { options, updateOptions, resetToDefaults } = useTickerSettings();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Show/Hide Ticker */}
      <div className="flex items-center justify-between">
        <Label htmlFor="show-ticker" className="text-sm font-medium">
          Show Ticker
        </Label>
        <Switch
          id="show-ticker"
          checked={options.showTicker}
          onCheckedChange={(checked) => 
            updateOptions({ showTicker: checked })
          }
        />
      </div>

      {/* Ticker Duration */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          Auto-rotation Duration: {options.tickerDuration}s
        </Label>
        <Slider
          value={[options.tickerDuration]}
          onValueChange={(value) => 
            updateOptions({ tickerDuration: value[0] })
          }
          min={2}
          max={30}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>2s</span>
          <span>30s</span>
        </div>
      </div>

      {/* Font Size Controls */}
      <div className="space-y-4">
        <Label className="text-sm font-medium">Font Sizes</Label>
        
        {/* Event Name Font Size */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Event Name: {options.eventFontSize}px
          </Label>
          <Slider
            value={[options.eventFontSize]}
            onValueChange={(value) => 
              updateOptions({ eventFontSize: value[0] })
            }
            min={10}
            max={20}
            step={1}
            className="w-full"
          />
        </div>

        {/* Ticker Font Size */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Ticker Text: {options.tickerFontSize}px
          </Label>
          <Slider
            value={[options.tickerFontSize]}
            onValueChange={(value) => 
              updateOptions({ tickerFontSize: value[0] })
            }
            min={8}
            max={16}
            step={1}
            className="w-full"
          />
        </div>

        {/* Icon Size */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Icons: {options.iconSize}px
          </Label>
          <Slider
            value={[options.iconSize]}
            onValueChange={(value) => 
              updateOptions({ iconSize: value[0] })
            }
            min={8}
            max={20}
            step={1}
            className="w-full"
          />
        </div>
      </div>

      {/* Reset Button */}
      {showResetButton && (
        <div className="pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={resetToDefaults}
            className="w-full"
          >
            Reset to Defaults
          </Button>
        </div>
      )}

    </div>
  );
};
