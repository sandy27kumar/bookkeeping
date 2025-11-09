import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Transaction {
  ID?: string;
  Date: string;
  Description: string;
  Type: 'Income' | 'Expense';
  Category: string;
  Amount: string;
  Notes?: string;
  Balance?: string;
}

export interface BalanceSummary {
  totalIncome: string;
  totalExpense: string;
  balance: string;
}

@Injectable({
  providedIn: 'root'
})
export class AccountsService {
  constructor(private api: ApiService) { }

  getTransactions(): Observable<Transaction[]> {
    return this.api.get<Transaction[]>('/accounts');
  }

  getTransaction(id: string): Observable<Transaction> {
    return this.api.get<Transaction>(`/accounts/${id}`);
  }

  createTransaction(transaction: Transaction): Observable<any> {
    return this.api.post('/accounts', transaction);
  }

  updateTransaction(id: string, transaction: Transaction): Observable<any> {
    return this.api.put(`/accounts/${id}`, transaction);
  }

  deleteTransaction(id: string): Observable<any> {
    return this.api.delete(`/accounts/${id}`);
  }

  getBalanceSummary(): Observable<BalanceSummary> {
    return this.api.get<BalanceSummary>('/accounts/summary/balance');
  }

  getTransactionsByCategory(category: string): Observable<Transaction[]> {
    return this.api.get<Transaction[]>(`/accounts/category/${category}`);
  }
}


