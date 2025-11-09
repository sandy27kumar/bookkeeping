import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BillingService, Invoice, InvoiceItem } from '../../../../services/billing.service';
import { InventoryService, Product } from '../../../../services/inventory.service';

@Component({
  selector: 'app-invoice-form',
  templateUrl: './invoice-form.component.html',
  styleUrls: ['./invoice-form.component.scss']
})
export class InvoiceFormComponent implements OnInit {
  invoiceForm: FormGroup;
  isEditMode = false;
  products: Product[] = [];
  gstTypes = ['CGST+SGST', 'IGST'];

  constructor(
    private fb: FormBuilder,
    private billingService: BillingService,
    private inventoryService: InventoryService,
    private dialogRef: MatDialogRef<InvoiceFormComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: Invoice | null
  ) {
    this.invoiceForm = this.fb.group({
      InvoiceDate: [new Date().toISOString().split('T')[0], Validators.required],
      CustomerName: ['', Validators.required],
      CustomerAddress: ['', Validators.required],
      CustomerGSTIN: [''],
      GSTType: ['CGST+SGST', Validators.required],
      PlaceOfSupply: [''],
      Items: this.fb.array([])
    });

    if (data) {
      this.isEditMode = true;
      this.invoiceForm.patchValue({
        InvoiceDate: data.InvoiceDate,
        CustomerName: data.CustomerName,
        CustomerAddress: data.CustomerAddress,
        CustomerGSTIN: data.CustomerGSTIN || '',
        GSTType: data.GSTType,
        PlaceOfSupply: data.PlaceOfSupply || ''
      });

      const items = typeof data.Items === 'string' ? JSON.parse(data.Items) : data.Items;
      items.forEach((item: InvoiceItem) => {
        this.addItem(item);
      });
    } else {
      this.addItem();
    }
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.inventoryService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

  get items(): FormArray {
    return this.invoiceForm.get('Items') as FormArray;
  }

  addItem(item?: InvoiceItem): void {
    const itemForm = this.fb.group({
      ProductID: [item?.ProductID || ''],
      HSN: [item?.HSN || '', [Validators.required, Validators.pattern(/^\d{4,8}$/)]],
      Description: [item?.Description || '', Validators.required],
      Quantity: [item?.Quantity || 1, [Validators.required, Validators.min(1)]],
      Price: [item?.Price || 0, [Validators.required, Validators.min(0)]],
      GSTRate: [item?.GSTRate || 0, [Validators.required, Validators.min(0), Validators.max(100)]]
    });

    this.items.push(itemForm);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  onProductChange(index: number, productId: string): void {
    const product = this.products.find(p => p.ID === productId);
    if (product) {
      const itemForm = this.items.at(index);
      itemForm.patchValue({
        Description: product.Name,
        Price: product.SalePrice
      });
    }
  }

  calculateItemTotal(index: number): number {
    const item = this.items.at(index).value;
    return (item.Quantity || 0) * (item.Price || 0);
  }

  calculateSubtotal(): number {
    return this.items.controls.reduce((sum, control) => {
      const item = control.value;
      return sum + ((item.Quantity || 0) * (item.Price || 0));
    }, 0);
  }

  calculateGST(): { cgst: number; sgst: number; igst: number } {
    const subtotal = this.calculateSubtotal();
    const gstType = this.invoiceForm.get('GSTType')?.value;
    let totalGST = 0;

    this.items.controls.forEach(control => {
      const item = control.value;
      const itemTotal = (item.Quantity || 0) * (item.Price || 0);
      const gstAmount = (itemTotal * (item.GSTRate || 0)) / 100;
      totalGST += gstAmount;
    });

    if (gstType === 'IGST') {
      return { cgst: 0, sgst: 0, igst: totalGST };
    } else {
      return { cgst: totalGST / 2, sgst: totalGST / 2, igst: 0 };
    }
  }

  calculateTotal(): number {
    const subtotal = this.calculateSubtotal();
    const gst = this.calculateGST();
    return subtotal + gst.cgst + gst.sgst + gst.igst;
  }

  onSubmit(): void {
    if (this.invoiceForm.valid && this.items.length > 0) {
      const invoiceData = {
        ...this.invoiceForm.value,
        Items: this.items.value
      };

      if (this.isEditMode && this.data?.InvoiceNumber) {
        this.billingService.updateInvoice(this.data.InvoiceNumber, invoiceData).subscribe({
          next: () => {
            this.snackBar.open('Invoice updated successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error updating invoice', 'Close', { duration: 3000 });
            console.error(error);
          }
        });
      } else {
        this.billingService.createInvoice(invoiceData).subscribe({
          next: () => {
            this.snackBar.open('Invoice created successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error creating invoice', 'Close', { duration: 3000 });
            console.error(error);
          }
        });
      }
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}


