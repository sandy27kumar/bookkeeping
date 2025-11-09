import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BillingService, Invoice } from '../../../../services/billing.service';
import { InvoiceFormComponent } from '../invoice-form/invoice-form.component';

@Component({
  selector: 'app-billing-list',
  templateUrl: './billing-list.component.html',
  styleUrls: ['./billing-list.component.scss']
})
export class BillingListComponent implements OnInit {
  displayedColumns: string[] = ['InvoiceNumber', 'InvoiceDate', 'CustomerName', 'Total', 'Status', 'actions'];
  dataSource = new MatTableDataSource<Invoice>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private billingService: BillingService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadInvoices();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadInvoices(): void {
    this.billingService.getInvoices().subscribe({
      next: (invoices) => {
        this.dataSource.data = invoices;
      },
      error: (error) => {
        this.snackBar.open('Error loading invoices', 'Close', { duration: 3000 });
        console.error(error);
      }
    });
  }

  openInvoiceForm(invoice?: Invoice): void {
    const dialogRef = this.dialog.open(InvoiceFormComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: invoice || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadInvoices();
      }
    });
  }

  deleteInvoice(id: string): void {
    if (confirm('Are you sure you want to delete this invoice?')) {
      this.billingService.deleteInvoice(id).subscribe({
        next: () => {
          this.snackBar.open('Invoice deleted successfully', 'Close', { duration: 3000 });
          this.loadInvoices();
        },
        error: (error) => {
          this.snackBar.open('Error deleting invoice', 'Close', { duration: 3000 });
          console.error(error);
        }
      });
    }
  }

  downloadPDF(id: string): void {
    this.billingService.downloadInvoicePDF(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice-${id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.snackBar.open('PDF downloaded successfully', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.snackBar.open('Error downloading PDF', 'Close', { duration: 3000 });
        console.error(error);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}


