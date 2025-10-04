import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { 
  QrCode, 
  Download, 
  Share2, 
  Copy, 
  Check,
  ExternalLink,
  Users,
  Calendar,
  MapPin,
  Trophy
} from 'lucide-react';
import { UnifiedEvent } from '@/types/unifiedEvent';

interface EventQRCodeProps {
  event: UnifiedEvent;
  className?: string;
}

export const EventQRCode: React.FC<EventQRCodeProps> = ({ event, className = "" }) => {
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Generate the event URL
  const eventUrl = `${window.location.origin}/event/${event.id}`;
  
  // Generate QR code when component mounts or event changes
  useEffect(() => {
    const generateQRCode = async () => {
      if (!event.id) return;
      
      setIsGenerating(true);
      try {
        const qrOptions = {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          },
          errorCorrectionLevel: 'M' as const
        };
        
        const qrDataURL = await QRCode.toDataURL(eventUrl, qrOptions);
        setQrCodeDataURL(qrDataURL);
      } catch (error) {
        console.error('Error generating QR code:', error);
      } finally {
        setIsGenerating(false);
      }
    };

    generateQRCode();
  }, [event.id, eventUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const handleDownloadQR = () => {
    if (!qrCodeDataURL) return;
    
    const link = document.createElement('a');
    link.download = `event-${event.name.replace(/[^a-zA-Z0-9]/g, '-')}-qr.png`;
    link.href = qrCodeDataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.name,
          text: `Join ${event.name} - ${event.eventType} event`,
          url: eventUrl
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback to copy
      handleCopyLink();
    }
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'league': return <Trophy className="w-4 h-4" />;
      case 'tournament': return <Trophy className="w-4 h-4" />;
      case 'practice': return <Users className="w-4 h-4" />;
      case 'casual': return <Users className="w-4 h-4" />;
      case 'quick-game': return <Trophy className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-red-500';
      case 'scheduled': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`gap-2 ${className}`}
          disabled={isGenerating}
        >
          <QrCode className="w-4 h-4" />
          {isGenerating ? 'Generating...' : 'QR Code'}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            Event QR Code
          </DialogTitle>
          <DialogDescription>
            Share this QR code to let others join your event
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Event Info Card */}
          <div className="bg-muted/50 rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {getEventTypeIcon(event.eventType)}
                <h3 className="font-semibold text-xl">{event.name}</h3>
              </div>
              <Badge 
                variant="secondary" 
                className={`${getStatusColor(event.status)} text-white text-sm px-3 py-1`}
              >
                {event.status.toUpperCase()}
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(event.startDate).toLocaleDateString()}</span>
              </div>
              
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span className="truncate">{event.location}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>{event.players.length} player{event.players.length !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          {/* QR Code Display */}
          <div className="flex flex-col items-center space-y-6">
            {qrCodeDataURL ? (
              <div className="bg-white p-6 rounded-lg border-2 border-dashed border-gray-300 shadow-sm">
                <img 
                  src={qrCodeDataURL} 
                  alt="Event QR Code" 
                  className="w-64 h-64"
                />
              </div>
            ) : (
              <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <QrCode className="w-16 h-16 mx-auto mb-3" />
                  <p className="text-lg">Generating QR Code...</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
              <Button 
                variant="outline" 
                onClick={handleCopyLink}
                className="flex-1 gap-2 h-10"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleDownloadQR}
                disabled={!qrCodeDataURL}
                className="flex-1 gap-2 h-10"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
              
              <Button 
                onClick={handleShare}
                className="flex-1 gap-2 h-10"
              >
                <Share2 className="w-4 h-4" />
                Share
              </Button>
            </div>

            {/* Event URL */}
            <div className="w-full">
              <label className="text-sm font-medium text-muted-foreground mb-1 block">
                Event URL:
              </label>
              <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                <code className="text-xs flex-1 truncate">{eventUrl}</code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(eventUrl, '_blank')}
                  className="p-1 h-auto"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
