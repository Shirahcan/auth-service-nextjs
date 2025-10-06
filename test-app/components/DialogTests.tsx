'use client';

import { useState, useEffect } from 'react';

/**
 * Test interface for dialog handlers
 * Simulates PostMessage events from iframe to trigger custom dialogs
 */
export function DialogTests() {
  const [lastDialog, setLastDialog] = useState<{
    type: string;
    title?: string;
    message: string;
    response?: any;
  } | null>(null);

  // Listen for dialog responses from the provider
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'REQUEST_RESPONSE') {
        console.log('[DialogTests] Received response:', event.data);

        if (event.data.payload?.confirmed !== undefined) {
          setLastDialog({
            type: 'Confirm',
            message: 'Custom confirm dialog',
            response: event.data.payload.confirmed ? 'Confirmed' : 'Cancelled',
          });
        } else if (event.data.payload?.value !== undefined) {
          setLastDialog({
            type: 'Prompt',
            message: 'Custom prompt dialog',
            response: event.data.payload.cancelled ? 'Cancelled' : event.data.payload.value,
          });
        } else if (event.data.payload?.acknowledged !== undefined) {
          setLastDialog({
            type: 'Alert',
            message: 'Custom alert dialog',
            response: 'Acknowledged',
          });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const testConfirmDialog = () => {
    // Simulate PostMessage event from iframe
    const requestId = `test-${Date.now()}`;
    window.postMessage({
      type: 'CONFIRM_REQUEST',
      payload: {
        title: 'Confirm Action',
        message: 'Are you sure you want to proceed with this action?',
        confirmText: 'Yes, Continue',
        cancelText: 'No, Cancel',
        variant: 'warning',
      },
      requestId,
      timestamp: Date.now(),
    }, window.location.origin);
  };

  const testPromptDialog = () => {
    // Simulate PostMessage event from iframe
    const requestId = `test-${Date.now()}`;
    window.postMessage({
      type: 'PROMPT_REQUEST',
      payload: {
        title: 'Enter Your Name',
        message: 'Please enter your full name:',
        defaultValue: 'John Doe',
        placeholder: 'Full name',
      },
      requestId,
      timestamp: Date.now(),
    }, window.location.origin);
  };

  const testAlertDialog = () => {
    // Simulate PostMessage event from iframe
    const requestId = `test-${Date.now()}`;
    window.postMessage({
      type: 'ALERT_REQUEST',
      payload: {
        title: 'Success!',
        message: 'Your operation completed successfully.',
        variant: 'success',
      },
      requestId,
      timestamp: Date.now(),
    }, window.location.origin);
  };

  return (
    <div className="card">
      <h3 className="section-title">Dialog Tests</h3>

      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
          <div className="font-medium mb-1">ℹ️ About Dialog Testing</div>
          <p>
            Dialogs are triggered by the iframe and handled by the parent window.
            The buttons below demonstrate native browser dialogs. In the real implementation,
            these would be triggered by PostMessage events from the iframe.
          </p>
        </div>

        {/* Last Dialog Response */}
        {lastDialog && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="font-medium text-green-800 mb-2">Last Dialog Response</div>
            <div className="space-y-1 text-sm text-green-700">
              <div>
                <span className="font-medium">Type:</span> {lastDialog.type}
              </div>
              <div>
                <span className="font-medium">Message:</span> {lastDialog.message}
              </div>
              {lastDialog.title && (
                <div>
                  <span className="font-medium">Title:</span> {lastDialog.title}
                </div>
              )}
              <div>
                <span className="font-medium">Response:</span>{' '}
                <code className="bg-white px-2 py-1 rounded">{String(lastDialog.response)}</code>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Dialog Test */}
        <div>
          <label className="label">Confirm Dialog</label>
          <button onClick={testConfirmDialog} className="btn-primary w-full">
            Test Confirm Dialog
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Tests the confirm dialog handler (Yes/No confirmation)
          </p>
        </div>

        {/* Prompt Dialog Test */}
        <div>
          <label className="label">Prompt Dialog</label>
          <button onClick={testPromptDialog} className="btn-primary w-full">
            Test Prompt Dialog
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Tests the prompt dialog handler (Text input dialog)
          </p>
        </div>

        {/* Alert Dialog Test */}
        <div>
          <label className="label">Alert Dialog</label>
          <button onClick={testAlertDialog} className="btn-primary w-full">
            Test Alert Dialog
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Tests the alert dialog handler (Simple acknowledgment)
          </p>
        </div>

        {/* Dialog Configuration Info */}
        <div className="bg-gray-50 rounded-lg p-3 text-sm">
          <div className="font-medium mb-2">Dialog Configuration Options</div>
          <div className="space-y-2">
            <div>
              <code className="bg-white px-2 py-1 rounded text-xs">
                dialogs.enabled = true/false
              </code>
              <p className="text-xs text-gray-600 mt-1">Enable or disable dialogs globally</p>
            </div>
            <div>
              <code className="bg-white px-2 py-1 rounded text-xs">
                onConfirmRequest
              </code>
              <p className="text-xs text-gray-600 mt-1">Custom confirm dialog handler</p>
            </div>
            <div>
              <code className="bg-white px-2 py-1 rounded text-xs">
                onPromptRequest
              </code>
              <p className="text-xs text-gray-600 mt-1">Custom prompt dialog handler</p>
            </div>
            <div>
              <code className="bg-white px-2 py-1 rounded text-xs">
                onAlertRequest
              </code>
              <p className="text-xs text-gray-600 mt-1">Custom alert dialog handler</p>
            </div>
          </div>
        </div>

        {/* Dialog Variants */}
        <div className="bg-gray-50 rounded-lg p-3 text-sm">
          <div className="font-medium mb-2">Dialog Variants</div>
          <div className="flex flex-wrap gap-2">
            <span className="badge-info">info</span>
            <span className="badge-warning">warning</span>
            <span className="badge-error">danger/error</span>
            <span className="badge-success">success</span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            Dialogs can have different variants to indicate severity or type
          </p>
        </div>
      </div>
    </div>
  );
}
