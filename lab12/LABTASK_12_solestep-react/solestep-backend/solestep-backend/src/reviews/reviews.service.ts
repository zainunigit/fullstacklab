import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { flowLog } from '../common/utils/flow-logger';
import { ReviewEntity } from '../database/entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ReviewEntity)
    private readonly reviewsRepo: Repository<ReviewEntity>,
  ) {}

  async getAllReviews() {
    flowLog('6 SERVICE', 'ReviewsService.getAllReviews()');
    return this.reviewsRepo.find({ order: { id: 'ASC' } });
  }

  async getReviewById(id: number) {
    flowLog('6 SERVICE', `ReviewsService.getReviewById(${id})`);
    const review = await this.reviewsRepo.findOneBy({ id });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async addReview(data: CreateReviewDto, userId: number) {
    flowLog('6 SERVICE', `ReviewsService.addReview(by user #${userId})`);
    const review = this.reviewsRepo.create({ ...data, userId });
    return this.reviewsRepo.save(review);
  }

  async updateReview(id: number, data: UpdateReviewDto) {
    flowLog('6 SERVICE', `ReviewsService.updateReview(${id})`);
    const review = await this.getReviewById(id);
    Object.assign(
      review,
      Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)),
      { id },
    );
    return this.reviewsRepo.save(review);
  }

  async deleteReview(id: number) {
    flowLog('6 SERVICE', `ReviewsService.deleteReview(${id})`);
    const review = await this.getReviewById(id);
    await this.reviewsRepo.remove(review);
    return { message: 'Review deleted successfully' };
  }
}