import { useState, useCallback } from 'react';

import { validatePassword, isAlpha } from '../lib/utils';

export type ResponseType = 'success' | 'error' | 'warning' | 'info';

interface AlertState {
  title: string;
  message: string;
  showConfirm: boolean;
}

interface NotifierState {
  visible: boolean;
  type: ResponseType;
  title: string;
  message: string;
}

export function useFormFeedback() {
  const [alert, setAlert] = useState<AlertState | null>(null);

  const [notifier, setNotifier] = useState<NotifierState>({
    visible: false,
    type: 'info',
    title: '',
    message: '',
  });
  const [nameErrorMsg, setNameErrorMsg] = useState('');

  const [passwordError, setPasswordError] = useState(false);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [confirmPasswordSuccess, setConfirmPasswordSuccess] = useState('');

  const [usernameErrorMsg, setUsernameErrorMsg] = useState('');

  const showNotifier = useCallback(
    (type: ResponseType, title: string, message: string) => {
      setNotifier({ visible: true, type, title, message });
    },
    [],
  );

  const hideNotifier = useCallback(() => {
    setNotifier(prev => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    (title: string, message: string, showConfirm: boolean) => {
      setAlert({ title, message, showConfirm });
    },
    [],
  );

  const hideAlert = useCallback(() => {
    setAlert(null);
  }, []);

  
   const handleName = useCallback((name: string) => {
    if (name.trim().length === 0) {
      setNameErrorMsg('Name cannot be empty.');
      return;
    }

    setNameErrorMsg('');
  }, []);

  const handlePassword = useCallback((password: string) => {
    const result = validatePassword(password);

    setPasswordError(!result.isValid);
    setPasswordErrorMsg(result.isValid ? '' : result.message);
    setPasswordSuccess(result.isValid ? result.message : '');
  }, []);

  const handleConfirmPassword = useCallback(
    (password: string, confirmPassword: string) => {
      if (password !== confirmPassword) {
        setConfirmPasswordError(
          'Password and confirmation password mismatch.',
        );
        setConfirmPasswordSuccess('');
      } else {
        setConfirmPasswordError('');
        setConfirmPasswordSuccess('Password match');
      }
    },
    [],
  );

  const handleUsername = useCallback((username: string) => {
    if (username.length > 0 && username.trim().length < 3) {
      setUsernameErrorMsg('Username must contain at least 3 characters.');
      return;
    }

    if (username && !isAlpha(username)) {
      setUsernameErrorMsg(
        'Username must contain only letters and numbers.',
      );
      return;
    }

    setUsernameErrorMsg('');
  }, []);

  return {
    alert,
    showAlert,
    hideAlert,

    notifier,
    showNotifier,
    hideNotifier,

    nameErrorMsg,
    handleName,

    // Password validation
    passwordError,
    passwordErrorMsg,
    passwordSuccess,
    handlePassword,

    // Confirm password validation
    confirmPasswordError,
    confirmPasswordSuccess,
    handleConfirmPassword,

    // Username validation
    usernameErrorMsg,
    handleUsername,
  };
}