import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Download, Mail, Trophy, Users, Calendar, DollarSign, Shield, Home } from "lucide-react";
import { RegistrationData } from "../RegistrationWizard";

interface ConfirmationStepProps {
  data: RegistrationData;
}

export const ConfirmationStep = ({ data }: ConfirmationStepProps) => {
  const registrationId = `MTC-2025-${Date.now().toString().slice(-6)}`;
  
  const handleDownloadReceipt = () => {
    // In a real app, this would generate and download a PDF receipt
    console.log("Downloading receipt for registration:", registrationId);
  };

  const handleEmailReceipt = () => {
    // In a real app, this would send an email receipt
    console.log("Emailing receipt to:", data.email);
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <Card className="shadow-elegant bg-gradient-subtle border-green-200">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-green-800">Registration Complete!</h1>
            <p className="text-lg text-green-700">
              Thank you for registering for the 2025 August Military Team Classic
            </p>
            <div className="bg-white p-4 rounded-lg border border-green-200 inline-block">
              <p className="text-sm text-muted-foreground mb-1">Registration ID</p>
              <p className="text-xl font-mono font-bold text-primary">{registrationId}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registration Summary */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-primary" />
            Registration Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Users className="w-5 h-5" />
                Personal Information
              </h3>
              <div className="space-y-1 text-sm">
                <p><strong>Name:</strong> {data.firstName} {data.lastName}</p>
                <p><strong>Email:</strong> {data.email}</p>
                <p><strong>Phone:</strong> {data.phone}</p>
                {data.usbcCard && <p><strong>USBC Card:</strong> {data.usbcCard}</p>}
                {data.militaryBackground && (
                  <Badge className="bg-military-green text-white">
                    <Shield className="w-3 h-3 mr-1" />
                    Military Background
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Team Details
              </h3>
              <div className="space-y-1 text-sm">
                <p><strong>Team:</strong> {data.teamName}</p>
                <p><strong>Captain:</strong> {data.teamCaptain}</p>
                <p><strong>Primary Squad:</strong> #{data.squadNumber}</p>
                {data.alternateSquads.length > 0 && (
                  <p><strong>Alternate Squads:</strong> #{data.alternateSquads.join(", #")}</p>
                )}
              </div>
            </div>
          </div>

          {/* Selected Events */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Selected Events ({data.selectedEvents.length})
            </h3>
            <div className="grid gap-2">
              {data.selectedEvents.map((eventId) => (
                <div key={eventId} className="flex justify-between items-center p-3 bg-accent rounded-lg">
                  <span className="font-medium capitalize">{eventId.replace(/-/g, ' ')}</span>
                  <Badge variant="secondary">Registered</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Information */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Payment Summary
            </h3>
            <div className="bg-gradient-gold p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Total Amount Paid</p>
                  <p className="text-sm text-muted-foreground">
                    Payment method: {data.paymentMethod === "credit" ? "Credit Card" : "Check"}
                  </p>
                </div>
                <div className="text-2xl font-bold text-primary">
                  ${data.totalAmount}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>What Happens Next?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mt-1">1</div>
              <div>
                <p className="font-medium">Email Confirmation</p>
                <p className="text-sm text-muted-foreground">You'll receive a detailed confirmation email within 5 minutes at {data.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mt-1">2</div>
              <div>
                <p className="font-medium">Squad Assignment</p>
                <p className="text-sm text-muted-foreground">We'll confirm your squad assignment and notify you of any changes</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mt-1">3</div>
              <div>
                <p className="font-medium">Tournament Information</p>
                <p className="text-sm text-muted-foreground">Detailed schedules and venue information will be sent closer to the tournament date</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button 
          onClick={handleDownloadReceipt}
          variant="outline"
          className="hover:scale-105 transition-transform duration-200"
        >
          <Download className="w-4 h-4 mr-2" />
          Download Receipt
        </Button>
        <Button 
          onClick={handleEmailReceipt}
          variant="outline"
          className="hover:scale-105 transition-transform duration-200"
        >
          <Mail className="w-4 h-4 mr-2" />
          Email Receipt
        </Button>
        <Button 
          onClick={() => window.location.href = "/"}
          className="bg-gradient-primary hover:scale-105 transition-transform duration-200 shadow-glow"
        >
          <Home className="w-4 h-4 mr-2" />
          Return to Home
        </Button>
      </div>

      {/* Contact Information */}
      <Card className="shadow-elegant">
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <h3 className="font-semibold">Need Help?</h3>
            <p className="text-sm text-muted-foreground">
              Contact us at <strong>1-702-228-7308</strong> or <strong>1-888-794-2010</strong>
            </p>
            <p className="text-xs text-muted-foreground">
              High Roller • PO Box 33009 • Las Vegas, NV 89133
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};