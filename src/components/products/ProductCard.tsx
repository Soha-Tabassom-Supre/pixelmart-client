export interface ProductItem {
  _id: string;
  name: string;
  thumbnail: string;
  category: string;
  fileType: string;
  price: number;
  discountPrice?: number;
  rating: number;
  sellerName: string;
}
