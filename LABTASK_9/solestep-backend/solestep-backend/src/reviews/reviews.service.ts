import { Injectable, NotFoundException } from '@nestjs/common';
import { flowLog } from '../common/utils/flow-logger';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  private reviews: any[] = [
    { id: 1, customerName: 'Ahmed Khan', rating: 5, comment: 'The Aero Runner shoes are extremely comfortable. They are perfect for my daily runs.' },
    { id: 2, customerName: 'Sarah Ali', rating: 5, comment: 'Great quality and the shoes look even better in person. Very happy with my purchase.' },
    { id: 3, customerName: 'Usman Raza', rating: 5, comment: 'Fast delivery and excellent quality. The Classic Oxford shoes are perfect.' },
  ];

  getAllReviews() {
    flowLog('6 SERVICE', 'ReviewsService.getAllReviews()');
    return this.reviews;
  }

  getReviewById(id: number) {
    flowLog('6 SERVICE', `ReviewsService.getReviewById(${id})`);
    const review = this.reviews.find((item) => item.id === id);
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  addReview(data: CreateReviewDto, userId: number) {
    flowLog('6 SERVICE', `ReviewsService.addReview(by user #${userId})`);
    const review = { id: this.nextId(), ...data, userId };
    this.reviews.push(review);
    return review;
  }

  updateReview(id: number, data: UpdateReviewDto) {
    flowLog('6 SERVICE', `ReviewsService.updateReview(${id})`);
    const review = this.getReviewById(id);
    Object.assign(review, Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)), { id });
    return review;
  }

  deleteReview(id: number) {
    flowLog('6 SERVICE', `ReviewsService.deleteReview(${id})`);
    this.getReviewById(id);
    this.reviews = this.reviews.filter((item) => item.id !== id);
    return { message: 'Review deleted successfully' };
  }

  private nextId() {
    return this.reviews.length ? Math.max(...this.reviews.map((item) => item.id)) + 1 : 1;
  }
}
