import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = 'https://localhost:7132/api/product';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  create(category: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, category);
  }

  update(id: number, category: Product): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, category);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  uploadImage(file: File): Observable<{ status: string; fileName: string; filePath: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{
      status: string;
      fileName: string;
      filePath: string;
    }>(`${this.apiUrl}/upload-image`, formData);
  }
  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }
}
