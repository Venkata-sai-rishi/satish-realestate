// src/services/leadService.ts

import apiClient from './api';
import type {
  ContactFormData, ShowingFormData,
  ValuationFormData, AppointmentFormData
} from '@/types';

export const leadService = {
  async submitContact(data: ContactFormData) {
    const res = await apiClient.post('/leads/contact', { ...data, fax: data.fax ?? '' });
    return res.data;
  },
  async submitShowing(data: ShowingFormData) {
    const res = await apiClient.post('/leads/schedule-showing', { ...data, fax: data.fax ?? '' });
    return res.data;
  },
  async submitQuestion(data: ContactFormData & { propertyAddress?: string; listingId?: string }) {
    const res = await apiClient.post('/leads/ask-question', { ...data, fax: data.fax ?? '' });
    return res.data;
  },
  async submitMortgageConsultation(data: Pick<ContactFormData, 'firstName'|'lastName'|'email'|'phone'> & { message?: string; fax?: string }) {
    const res = await apiClient.post('/leads/mortgage-consultation', { ...data, fax: data.fax ?? '' });
    return res.data;
  },
  async submitValuation(data: ValuationFormData & { fax?: string }) {
    const res = await apiClient.post('/valuation', { ...data, fax: data.fax ?? '' });
    return res.data;
  },
  async bookAppointment(data: AppointmentFormData) {
    const res = await apiClient.post('/appointments', data);
    return res.data;
  },
};
