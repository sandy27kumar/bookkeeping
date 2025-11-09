import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface InvoiceItem {
  ProductID?: string;
  HSN: string;
  Description: string;
  Quantity: number;
  Price: number;
  GSTRate: number;
}

export interface Invoice {
  InvoiceNumber?: string;
  InvoiceDate: string;
  CustomerName: string;
  CustomerAddress: string;
  CustomerGSTIN?: string;
  Items: InvoiceItem[];
  GSTType: 'CGST+SGST' | 'IGST';
  PlaceOfSupply?: string;
  Subtotal?: string;
  CGST?: string;
  SGST?: string;
  IGST?: string;
  Total?: string;
  Status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BillingService {
  constructor(private api: ApiService) { }

  getInvoices(): Observable<Invoice[]> {
    return this.api.get<Invoice[]>('/billing');
  }

  getInvoice(id: string): Observable<Invoice> {
    return this.api.get<Invoice>(`/billing/${id}`);
  }

  createInvoice(invoice: Invoice): Observable<any> {
    return this.api.post('/billing', invoice);
  }

  updateInvoice(id: string, invoice: Invoice): Observable<any> {
    return this.api.put(`/billing/${id}`, invoice);
  }

  deleteInvoice(id: string): Observable<any> {
    return this.api.delete(`/billing/${id}`);
  }

  downloadInvoicePDF(id: string): Observable<Blob> {
    return this.api.downloadFile(`/billing/${id}/pdf`);
  }
}


