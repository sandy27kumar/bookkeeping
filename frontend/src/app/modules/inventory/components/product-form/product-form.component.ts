import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InventoryService, Product } from '../../../../services/inventory.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;
  units = ['pcs', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'box', 'pack'];
  categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Furniture', 'Other'];

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private dialogRef: MatDialogRef<ProductFormComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: Product | null
  ) {
    this.productForm = this.fb.group({
      Name: ['', Validators.required],
      SKU: [''],
      Description: [''],
      Quantity: ['0', [Validators.required, Validators.pattern(/^\d+(\.\d+)?$/)]],
      PurchasePrice: ['0', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      SalePrice: ['0', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      Unit: ['pcs', Validators.required],
      Category: ['']
    });

    if (data) {
      this.isEditMode = true;
      this.productForm.patchValue(data);
    }
  }

  ngOnInit(): void {
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      const productData = this.productForm.value;
      
      if (this.isEditMode && this.data?.ID) {
        this.inventoryService.updateProduct(this.data.ID, productData).subscribe({
          next: () => {
            this.snackBar.open('Product updated successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error updating product', 'Close', { duration: 3000 });
            console.error(error);
          }
        });
      } else {
        this.inventoryService.createProduct(productData).subscribe({
          next: () => {
            this.snackBar.open('Product created successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error creating product', 'Close', { duration: 3000 });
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


