import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AccountsService, Transaction } from '../../../../services/accounts.service';

@Component({
  selector: 'app-transaction-form',
  templateUrl: './transaction-form.component.html',
  styleUrls: ['./transaction-form.component.scss']
})
export class TransactionFormComponent implements OnInit {
  transactionForm: FormGroup;
  isEditMode = false;
  categories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Salary', 'Freelance', 'Other'];

  constructor(
    private fb: FormBuilder,
    private accountsService: AccountsService,
    private dialogRef: MatDialogRef<TransactionFormComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: Transaction | null
  ) {
    this.transactionForm = this.fb.group({
      Date: [new Date().toISOString().split('T')[0], Validators.required],
      Description: ['', Validators.required],
      Type: ['Expense', Validators.required],
      Category: ['', Validators.required],
      Amount: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      Notes: ['']
    });

    if (data) {
      this.isEditMode = true;
      this.transactionForm.patchValue(data);
    }
  }

  ngOnInit(): void {
  }

  onSubmit(): void {
    if (this.transactionForm.valid) {
      const transactionData = this.transactionForm.value;
      
      if (this.isEditMode && this.data?.ID) {
        this.accountsService.updateTransaction(this.data.ID, transactionData).subscribe({
          next: () => {
            this.snackBar.open('Transaction updated successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error updating transaction', 'Close', { duration: 3000 });
            console.error(error);
          }
        });
      } else {
        this.accountsService.createTransaction(transactionData).subscribe({
          next: () => {
            this.snackBar.open('Transaction created successfully', 'Close', { duration: 3000 });
            this.dialogRef.close(true);
          },
          error: (error) => {
            this.snackBar.open('Error creating transaction', 'Close', { duration: 3000 });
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


