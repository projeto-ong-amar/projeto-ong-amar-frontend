import { useEffect, useRef } from 'react';
import { useToast } from './ToastProvider.jsx';

export function FeedbackToastSync({ error, success, warning, info, titleMap }) {
  const { showToast } = useToast();
  const last = useRef({ error: '', success: '', warning: '', info: '' });

  useEffect(() => {
    if (!error) {
      last.current.error = '';
      return;
    }
    if (error && error !== last.current.error) {
      showToast({ type: 'error', title: titleMap?.error, message: error, duration: 6500 });
      last.current.error = error;
    }
  }, [error, showToast, titleMap]);

  useEffect(() => {
    if (!success) {
      last.current.success = '';
      return;
    }
    if (success && success !== last.current.success) {
      showToast({ type: 'success', title: titleMap?.success, message: success });
      last.current.success = success;
    }
  }, [success, showToast, titleMap]);

  useEffect(() => {
    if (!warning) {
      last.current.warning = '';
      return;
    }
    if (warning && warning !== last.current.warning) {
      showToast({ type: 'warning', title: titleMap?.warning, message: warning });
      last.current.warning = warning;
    }
  }, [warning, showToast, titleMap]);

  useEffect(() => {
    if (!info) {
      last.current.info = '';
      return;
    }
    if (info && info !== last.current.info) {
      showToast({ type: 'info', title: titleMap?.info, message: info });
      last.current.info = info;
    }
  }, [info, showToast, titleMap]);

  return null;
}

export default FeedbackToastSync;
