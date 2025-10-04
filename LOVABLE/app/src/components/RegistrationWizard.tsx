import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Users, Calendar, CreditCard, CheckCircle } from "lucide-react";
import { PersonalInfoStep } from "./registration/PersonalInfoStep";
import { TeamDetailsStep } from "./registration/TeamDetailsStep";
import { EventSelectionStep } from "./registration/EventSelectionStep";
import { PaymentStep } from "./registration/PaymentStep";
import { ConfirmationStep } from "./registration/ConfirmationStep";
import { UserSelector } from "./registration/UserSelector";
import { TeamSelector } from "./registration/TeamSelector";
import { getCurrentUser, getUserTeams, type User, type Team } from "@/data/mockData";

export interface RegistrationData {
  // Personal Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  birthDate: string;
  ssn: string;
  usbcCard: string;
  gender: "M" | "F";
  
  // Team Details
  teamName: string;
  teamCaptain: string;
  militaryBackground: boolean;
  squadNumber: number;
  alternateSquads: number[];
  
  // Events
  selectedEvents: string[];
  totalAmount: number;
  
  // Payment
  paymentMethod: "credit" | "check";
  cardNumber?: string;
  expiryDate?: string;
  cvc?: string;
  nameOnCard?: string;
}

const steps = [
  { id: 0, title: "User", icon: Users, description: "Who's registering?" },
  { id: 1, title: "Personal Info", icon: Users, description: "Your basic information" },
  { id: 2, title: "Team Details", icon: Trophy, description: "Squad and team setup" },
  { id: 3, title: "Event Selection", icon: Calendar, description: "Choose your events" },
  { id: 4, title: "Payment", icon: CreditCard, description: "Complete your registration" },
  { id: 5, title: "Confirmation", icon: CheckCircle, description: "You're all set!" }
];

export const RegistrationWizard = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [registrationData, setRegistrationData] = useState<RegistrationData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    birthDate: "",
    ssn: "",
    usbcCard: "",
    gender: "M",
    teamName: "",
    teamCaptain: "",
    militaryBackground: false,
    squadNumber: 1,
    alternateSquads: [],
    selectedEvents: [],
    totalAmount: 0,
    paymentMethod: "credit"
  });

  const updateData = (newData: Partial<RegistrationData>) => {
    setRegistrationData(prev => ({ ...prev, ...newData }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = (currentStep / (steps.length - 1)) * 100;

  const handleUserSelected = (user: User) => {
    setSelectedUser(user);
    // Prefill user data
    updateData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      zip: user.zip,
      birthDate: user.birthDate,
      ssn: user.ssn,
      usbcCard: user.usbcCard,
      gender: user.gender
    });
    nextStep();
  };

  const handleTeamSelected = (team: Team | null) => {
    setSelectedTeam(team);
    if (team) {
      updateData({
        teamName: team.name,
        teamCaptain: team.captain,
        militaryBackground: team.militaryBackground,
        squadNumber: team.squadNumber,
        alternateSquads: team.alternateSquads
      });
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <UserSelector onUserSelected={handleUserSelected} />;
      case 1:
        return <PersonalInfoStep data={registrationData} updateData={updateData} onNext={nextStep} />;
      case 2:
        return selectedUser ? (
          <TeamSelector 
            user={selectedUser} 
            selectedTeam={selectedTeam}
            onTeamSelected={handleTeamSelected}
            onCreateNew={() => {
              setSelectedTeam(null);
              nextStep();
            }}
            onNext={nextStep}
            onPrev={prevStep}
          />
        ) : null;
      case 3:
        return selectedUser ? (
          <EventSelectionStep 
            data={registrationData} 
            updateData={updateData} 
            onNext={nextStep} 
            onPrev={prevStep}
            currentUser={selectedUser}
          />
        ) : null;
      case 4:
        return <PaymentStep data={registrationData} updateData={updateData} onNext={nextStep} onPrev={prevStep} />;
      case 5:
        return <ConfirmationStep data={registrationData} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            2025 August Military Team Classic
          </h1>
          <p className="text-muted-foreground text-lg">
            Complete your registration in a few simple steps
          </p>
        </div>

        {/* Progress Bar */}
        <Card className="mb-8 shadow-elegant">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-center mb-4">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex flex-col items-center space-y-2 ${
                    currentStep >= step.id ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <div
                    className={`rounded-full w-12 h-12 flex items-center justify-center border-2 transition-all duration-300 ${
                      currentStep >= step.id
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'border-muted-foreground'
                    }`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                  <div className="text-center hidden sm:block">
                    <p className="text-sm font-medium">{step.title}</p>
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <Progress value={progress} className="h-2" />
          </CardHeader>
        </Card>

        {/* Current Step */}
        <div className="animate-fade-in">
          {renderStep()}
        </div>
      </div>
    </div>
  );
};