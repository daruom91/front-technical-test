import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { SidebarComponent } from './shared/layout/sidebar/sidebar.component';
@Component({
	selector: 'ic-root',
	imports: [RouterOutlet, SidebarComponent],
	templateUrl: './app.component.html',
	styleUrl: './app.component.scss',
})
export class AppComponent {}
