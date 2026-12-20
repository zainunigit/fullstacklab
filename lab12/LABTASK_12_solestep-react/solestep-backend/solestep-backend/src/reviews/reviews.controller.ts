import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { flowLog } from '../common/utils/flow-logger';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get()
  getAllReviews() {
    flowLog('5 CONTROLLER', 'ReviewsController.getAllReviews()');
    return this.reviewsService.getAllReviews();
  }

  @Public()
  @Get(':id')
  getReviewById(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'ReviewsController.getReviewById()');
    return this.reviewsService.getReviewById(id);
  }

  // any logged-in user may write a review
  @Post()
  addReview(@Body() review: CreateReviewDto, @CurrentUser('id') userId: number) {
    flowLog('5 CONTROLLER', 'ReviewsController.addReview()');
    return this.reviewsService.addReview(review, userId);
  }

  @Roles(Role.Admin)
  @Patch(':id')
  updateReview(@Param('id', ParseIdPipe) id: number, @Body() review: UpdateReviewDto) {
    flowLog('5 CONTROLLER', 'ReviewsController.updateReview()');
    return this.reviewsService.updateReview(id, review);
  }

  @Roles(Role.Admin)
  @Delete(':id')
  deleteReview(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'ReviewsController.deleteReview()');
    return this.reviewsService.deleteReview(id);
  }
}
