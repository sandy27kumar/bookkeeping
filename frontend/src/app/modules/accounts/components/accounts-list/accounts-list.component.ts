import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AccountsService, Transaction } from '../../../../services/accounts.service';
import { TransactionFormComponent } from '../transaction-form/transaction-form.component';

@Component({
  selector: 'app-accounts-list',
  templateUrl: './accounts-list.component.html',
  styleUrls: ['./accounts-list.component.scss']
})
export class AccountsListComponent implements OnInit {
  displayedColumns: string[] = ['Date', 'Description', 'Type', 'Category', 'Amount', 'Balance', 'actions'];
  dataSource = new MatTableDataSource<Transaction>([]);
  balanceSummary: any = {};

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private accountsService: AccountsService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadTransactions();
    this.loadBalanceSummary();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadTransactions(): void {
    this.accountsService.getTransactions().subscribe({
      next: (transactions) => {
        this.dataSource.data = transactions;
      },
      error: (error) => {
        this.snackBar.open('Error loading transactions', 'Close', { duration: 3000 });
        console.error(error);
      }
    });
  }

  loadBalanceSummary(): void {
    this.accountsService.getBalanceSummary().subscribe({
      next: (summary) => {
        this.balanceSummary = summary;
      },
      error: (error) => {
        console.error(error);
      }
    });
  }

  openTransactionForm(transaction?: Transaction): void {
    const dialogRef = this.dialog.open(TransactionFormComponent, {
      width: '500px',
      data: transaction || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTransactions();
        this.loadBalanceSummary();
      }
    });
  }

  deleteTransaction(id: string): void {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this.accountsService.deleteTransaction(id).subscribe({
        next: () => {
          this.snackBar.open('Transaction deleted successfully', 'Close', { duration: 3000 });
          this.loadTransactions();
          this.loadBalanceSummary();
        },
        error: (error) => {
          this.snackBar.open('Error deleting transaction', 'Close', { duration: 3000 });
          console.error(error);
        }
      });
    }
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}


