import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { catchError, tap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export const errorLoggingInterceptor: HttpInterceptorFn = (req, next) => {
	const _snackBar = inject(MatSnackBar);

	return next(req).pipe(
		// success logging
		tap(event => {
			if (event instanceof HttpResponse) {
				// console.log('HTTP success:', event);
				// _snackBar.open('Success action', 'Close', {
				// 	duration: 5000,
				// 	panelClass: ['success-snackbar'],
				// 	horizontalPosition: 'right',
				// 	verticalPosition: 'top',
				// });
			}
		}),
		catchError(error => {
			// error logging
			console.error('HTTP error:', error);
			_snackBar.open(
				error.error.desc ||
					error.error.errors[0].message ||
					'An error occurred',
				'Close',
				{
					duration: 5000,
					panelClass: ['error-snackbar'],
				}
			);
			return throwError(() => error);
		})
	);
};
