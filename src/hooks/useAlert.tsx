import {useState, useCallback} from 'react';

interface AlertConfig {
  title: string;
  message: string;
  type?: 'alert' | 'confirm' | 'success' | 'error';
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export const useAlert = () => {
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);
  const [visible, setVisible] = useState(false);

  const showAlert = useCallback((config: AlertConfig) => {
    setAlertConfig(config);
    setVisible(true);
  }, []);

  const hideAlert = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      setAlertConfig(null);
    }, 300);
  }, []);

  const handleConfirm = useCallback(() => {
    alertConfig?.onConfirm?.();
    hideAlert();
  }, [alertConfig, hideAlert]);

  const handleCancel = useCallback(() => {
    alertConfig?.onCancel?.();
    hideAlert();
  }, [alertConfig, hideAlert]);

  return {
    alertConfig,
    visible,
    showAlert,
    hideAlert,
    handleConfirm,
    handleCancel,
  };
};
