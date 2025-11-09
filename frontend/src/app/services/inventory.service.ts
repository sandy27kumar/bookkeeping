import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Product {
  ID?: string;
  Name: string;
  SKU?: string;
  Description?: string;
  Quantity: string;
  PurchasePrice: string;
  SalePrice: string;
  Unit?: string;
  Category?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  constructor(private api: ApiService) { }

  getProducts(): Observable<Product[]> {
    return this.api.get<Product[]>('/inventory');
  }

  getProduct(id: string): Observable<Product> {
    return this.api.get<Product>(`/inventory/${id}`);
  }

  createProduct(product: Product): Observable<any> {
    return this.api.post('/inventory', product);
  }

  updateProduct(id: string, product: Product): Observable<any> {
    return this.api.put(`/inventory/${id}`, product);
  }

  deleteProduct(id: string): Observable<any> {
    return this.api.delete(`/inventory/${id}`);
  }

  updateStock(id: string, quantity: number, operation: 'add' | 'subtract' | 'set'): Observable<any> {
    return this.api.patch(`/inventory/${id}/stock`, { quantity, operation });
  }

  getLowStockProducts(threshold: number = 10): Observable<Product[]> {
    return this.api.get<Product[]>(`/inventory/alerts/low-stock?threshold=${threshold}`);
  }
}


