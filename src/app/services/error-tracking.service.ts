import { Injectable, ErrorHandler, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ErrorTrackingService implements ErrorHandler {
  private readonly messageService = inject(MessageService);

  handleError(error: any): void {
    // Log to console in development
    if (!environment.production) {
      console.error('❌ Error:', error);
    }

    // Format user-friendly message
    const userMessage = this.getUserFriendlyMessage(error);
    
    // Show toast for user
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: userMessage,
      life: 5000,
      sticky: false
    });

    // Send to error tracking service
    this.sendToErrorTracker(error);
  }

  private getUserFriendlyMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'Network error. Please check your connection.';
        case 400:
          return 'Invalid request. Please check your input.';
        case 401:
          return 'You are not authorized. Please log in.';
        case 403:
          return 'You don\'t have permission to do that.';
        case 404:
          return 'The requested resource was not found.';
        case 500:
          return 'Server error. Please try again later.';
        default:
          return 'An unexpected error occurred.';
      }
    }
    
    if (error.message) {
      return error.message;
    }
    
    return 'An unexpected error occurred.';
  }

  private sendToErrorTracker(error: any): void {
    // In production, send to services like Sentry, LogRocket, etc.
    const errorData = {
      message: error.message,
      stack: error.stack,
      url: globalThis.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    };

    // Store in localStorage for demo
    const errors = JSON.parse(localStorage.getItem('error_logs') || '[]');
    errors.push(errorData);
    
    if (errors.length > 50) {
      errors.shift();
    }
    
    localStorage.setItem('error_logs', JSON.stringify(errors));
  }
}