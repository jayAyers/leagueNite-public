import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, ArrowRight, ArrowLeft, Shield } from "lucide-react";
import { RegistrationData } from "../RegistrationWizard";

interface TeamDetailsStepProps {
  data: RegistrationData;
  updateData: (data: Partial<RegistrationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const squadNumbers = Array.from({ length: 27 }, (_, i) => i + 1);

export const TeamDetailsStep = ({ data, updateData, onNext, onPrev }: TeamDetailsStepProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.teamName && data.teamCaptain && data.squadNumber) {
      onNext();
    }
  };

  const handleAlternateSquadChange = (squadNum: number, checked: boolean) => {
    if (checked) {
      updateData({ alternateSquads: [...data.alternateSquads, squadNum] });
    } else {
      updateData({ alternateSquads: data.alternateSquads.filter(s => s !== squadNum) });
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center">
            <Trophy className="w-5 h-5 text-foreground" />
          </div>
          Team Details & Squad Selection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="teamName">Team Name *</Label>
              <Input
                id="teamName"
                value={data.teamName}
                onChange={(e) => updateData({ teamName: e.target.value })}
                placeholder="Enter your team name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teamCaptain">Team Captain *</Label>
              <Input
                id="teamCaptain"
                value={data.teamCaptain}
                onChange={(e) => updateData({ teamCaptain: e.target.value })}
                placeholder="Captain's name"
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2 p-4 bg-accent rounded-lg border">
              <Checkbox
                id="militaryBackground"
                checked={data.militaryBackground}
                onCheckedChange={(checked) => updateData({ militaryBackground: !!checked })}
              />
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-military-green" />
                <Label htmlFor="militaryBackground" className="text-sm font-medium">
                  Military Background
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="squadNumber">Primary Squad Choice *</Label>
              <Select
                value={data.squadNumber.toString()}
                onValueChange={(value) => updateData({ squadNumber: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your preferred squad" />
                </SelectTrigger>
                <SelectContent>
                  {squadNumbers.map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      Squad {num}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Alternate Squad Choices</Label>
              <p className="text-sm text-muted-foreground">
                Select up to 3 alternate squads in case your primary choice is full
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 gap-2 max-h-48 overflow-y-auto p-4 border rounded-lg bg-muted/20">
                {squadNumbers
                  .filter(num => num !== data.squadNumber)
                  .map((num) => (
                    <div key={num} className="flex items-center space-x-2">
                      <Checkbox
                        id={`squad-${num}`}
                        checked={data.alternateSquads.includes(num)}
                        onCheckedChange={(checked) => handleAlternateSquadChange(num, !!checked)}
                        disabled={data.alternateSquads.length >= 3 && !data.alternateSquads.includes(num)}
                      />
                      <Label htmlFor={`squad-${num}`} className="text-sm">
                        {num}
                      </Label>
                    </div>
                  ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Selected alternates: {data.alternateSquads.join(", ") || "None"}
              </p>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Important Notes:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Only the Team Captain can request a squad and submit lineups</li>
              <li>• New 2025 forms required for each player - last year's forms cannot be used</li>
              <li>• Tournament entry fee: $200 per person</li>
              <li>• Check squad availability before confirming your selection</li>
            </ul>
          </div>

          <div className="flex justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onPrev}
              className="hover:scale-105 transition-transform duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              type="submit"
              className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow"
            >
              Continue to Events
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};