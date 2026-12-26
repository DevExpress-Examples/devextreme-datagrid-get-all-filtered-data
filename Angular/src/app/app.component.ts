import { Component, signal, viewChild } from '@angular/core';
import { DxDataGridModule, DxDataGridComponent, DxButtonModule } from 'devextreme-angular';
import { isItemsArray } from 'devextreme-angular/common/data';
import notify from 'devextreme/ui/notify';
import { AppService, type Order } from './app.service';

@Component({
  imports: [DxButtonModule, DxDataGridModule],
  providers: [AppService],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  readonly dataGrid = viewChild<DxDataGridComponent<Order, number>>(DxDataGridComponent);

  orders: Order[];

  filteredData = signal<Order[]>([]);

  constructor(private readonly service: AppService) {
    this.orders = service.getOrders();
  }

  getFilteredAndSortedData(): void {
    const gridInstance = this.dataGrid()?.instance;
    if (!gridInstance) return;

    const filterExpr = gridInstance.getCombinedFilter(true);
    const dataSource = gridInstance.getDataSource();
    const loadOptions = dataSource.loadOptions();

    dataSource
      .store()
      .load({ filter: filterExpr, sort: loadOptions.sort, group: loadOptions.group })
      .then((result) => {
        if (isItemsArray(result)) {
          this.filteredData.set(result);
        }
      })
      .catch((error: unknown) => notify(String(error), 'error', 1000));
  }
}
