import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, ArrowRight, ArrowLeft, DollarSign, Check, Shield } from "lucide-react";
import { RegistrationData } from "../RegistrationWizard";

interface PaymentStepProps {
  data: RegistrationData;
  updateData: (data: Partial<RegistrationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const PaymentStep = ({ data, updateData, onNext, onPrev }: PaymentStepProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (data.paymentMethod === "credit") {
      if (data.cardNumber && data.expiryDate && data.cvc && data.nameOnCard) {
        onNext();
      }
    } else {
      onNext(); // For check payments, no additional validation needed
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-primary-foreground" />
          </div>
          Payment Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Payment Summary */}
          <div className="bg-gradient-gold p-6 rounded-lg border">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Payment Summary
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Events ({data.selectedEvents.length} selected)</span>
                <span>${data.totalAmount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Processing Fee</span>
                <span>$0.00</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total Amount</span>
                <span>${data.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Payment Method</Label>
            <RadioGroup
              value={data.paymentMethod}
              onValueChange={(value: "credit" | "check") => updateData({ paymentMethod: value })}
              className="grid grid-cols-1 gap-4"
            >
              <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <RadioGroupItem value="credit" id="credit" />
                <div className="flex-1">
                  <Label htmlFor="credit" className="font-medium">Credit Card</Label>
                  <p className="text-sm text-muted-foreground">Pay securely with your credit card</p>
                </div>
                <div className="flex gap-2">
                  <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">VISA</div>
                  <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">MC</div>
                  <div className="w-8 h-5 bg-green-600 rounded text-white text-xs flex items-center justify-center font-bold">AMEX</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <RadioGroupItem value="check" id="check" />
                <div className="flex-1">
                  <Label htmlFor="check" className="font-medium">Personal/Business Check</Label>
                  <p className="text-sm text-muted-foreground">Mail check to High Roller (details below)</p>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Credit Card Form */}
          {data.paymentMethod === "credit" && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-2">
                <Label htmlFor="nameOnCard">Name on Card *</Label>
                <Input
                  id="nameOnCard"
                  value={data.nameOnCard || ""}
                  onChange={(e) => updateData({ nameOnCard: e.target.value })}
                  placeholder="Full name as shown on card"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number *</Label>
                <Input
                  id="cardNumber"
                  value={data.cardNumber || ""}
                  onChange={(e) => updateData({ cardNumber: formatCardNumber(e.target.value) })}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date *</Label>
                  <Input
                    id="expiryDate"
                    value={data.expiryDate || ""}
                    onChange={(e) => updateData({ expiryDate: formatExpiryDate(e.target.value) })}
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvc">CVC *</Label>
                  <Input
                    id="cvc"
                    value={data.cvc || ""}
                    onChange={(e) => updateData({ cvc: e.target.value.replace(/\D/g, '') })}
                    placeholder="123"
                    maxLength={4}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-green-50 p-3 rounded-lg border border-green-200">
                <Shield className="w-5 h-5 text-green-600" />
                <span>Your payment information is encrypted and secure</span>
              </div>
            </div>
          )}

          {/* Check Payment Instructions */}
          {data.paymentMethod === "check" && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  Check Payment Instructions
                </h4>
                <div className="text-sm text-blue-800 space-y-2">
                  <p><strong>Make check payable to:</strong> High Roller</p>
                  <p><strong>Mail to:</strong></p>
                  <div className="ml-4">
                    <p>High Roller</p>
                    <p>PO Box 33009</p>
                    <p>Las Vegas, NV 89133</p>
                  </div>
                  <p><strong>Amount:</strong> ${data.totalAmount}</p>
                  <p><strong>Memo:</strong> 2025 August Military Team Classic - {data.firstName} {data.lastName}</p>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <strong>Important:</strong> Checks must be received by July 23, 2025. 
                  Personal checks and business checks are accepted until this date.
                </p>
              </div>
            </div>
          )}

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
              {data.paymentMethod === "credit" ? "Process Payment" : "Complete Registration"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};