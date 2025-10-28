import { useState } from 'react';

export function useExportPayment() {
  const [isChecking, setIsChecking] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<{
    paid: boolean;
    payment?: any;
  } | null>(null);

  /**
   * Check if payment has been made for a project
   */
  const checkPaymentStatus = async (projectHash: string) => {
    setIsChecking(true);
    try {
      const response = await fetch(`/api/payments/check?projectHash=${projectHash}`);
      
      if (!response.ok) {
        throw new Error('Failed to check payment status');
      }

      const data = await response.json();
      setPaymentStatus(data);
      return data;
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    } finally {
      setIsChecking(false);
    }
  };

  /**
   * Clear payment status
   */
  const clearPaymentStatus = () => {
    setPaymentStatus(null);
  };

  return {
    checkPaymentStatus,
    clearPaymentStatus,
    isChecking,
    paymentStatus,
  };
}