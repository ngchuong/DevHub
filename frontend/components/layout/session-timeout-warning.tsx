"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface SessionTimeoutWarningProps {
  show: boolean;
  timeRemaining: number;
  onExtend: () => void;
}

export function SessionTimeoutWarning({
  show,
  timeRemaining,
  onExtend,
}: SessionTimeoutWarningProps) {
  const [displayTime, setDisplayTime] = useState("");

  useEffect(() => {
    const updateDisplayTime = () => {
      const seconds = Math.ceil(timeRemaining / 1000);
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      
      if (minutes > 0) {
        setDisplayTime(`${minutes}:${remainingSeconds.toString().padStart(2, "0")}`);
      } else {
        setDisplayTime(`${seconds}s`);
      }
    };

    updateDisplayTime();
    const interval = setInterval(updateDisplayTime, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining]);

  return (
    <Dialog open={show} onOpenChange={() => {}}>
      <DialogContent variant="warning" className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Phiên đăng nhập sắp hết hạn</DialogTitle>
          <DialogDescription>
            Bạn đã không hoạt động trong một thời gian. Phiên đăng nhập của bạn sẽ hết hạn sau{" "}
            <span className="font-semibold text-yellow-700 dark:text-yellow-400">
              {displayTime}
            </span>
            . Bạn có muốn tiếp tục làm việc không?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={onExtend} variant="default">
            Tiếp tục làm việc
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

