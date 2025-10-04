import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Trophy } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { useTickerSettings } from '@/contexts/TickerSettingsContext';

export const MobileSidebarToggle: React.FC = () => {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();
  const { options } = useTickerSettings();

  // Only show on mobile when sidebar is closed
  if (!isMobile || openMobile) {
    return null;
  }

  return (
    <Button
      onClick={() => setOpenMobile(true)}
      className="w-8 h-8 rounded shadow-lg hover:shadow-xl transition-all duration-200 p-0 bg-primary hover:bg-primary/90"
      title="Open sidebar"
    >
      <Trophy className="w-4 h-4 text-primary-foreground" />
    </Button>
  );
};
