import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';

export default class GifController extends Controller {
  @service router;
  @service session;
  @service('tm-data') tmData;

  @tracked userRating = 0;

  get currentUserId() {
    return this.session.data.authenticated.user.id;
  }

  // The current user's rating record for this gif, or null. Ratings are a
  // live record array (0 or 1 items) scoped to the user by the server.
  get ratingRecord() {
    const ratings = this.model?.ratings;
    return ratings && ratings.length ? ratings.objectAt(0) : null;
  }

  // tm-data records/arrays are self-referential thenables, so we drive them
  // with jQuery-deferred `.then(done, fail)` callbacks rather than await.
  refreshOnSuccess() {
    return [
      () => this.router.refresh(),
      (error) => {
        console.error('tm-data operation failed:', error);
        alert('Something went wrong. Please try again.');
      },
    ];
  }

  @action
  updateRating(event) {
    this.userRating = event.target.value;
  }

  @action
  submitRating() {
    const gifId = this.model.gif.id;
    const existing = this.ratingRecord;
    const [done, fail] = this.refreshOnSuccess();

    if (existing) {
      existing.set('rating', Number(this.userRating));
      existing.saveRecord().then(done, fail);
    } else {
      const rating = this.tmData
        .get('Rating')
        .createRecord({ gif_id: gifId, rating: Number(this.userRating) });
      rating.saveRecord().then(done, fail);
    }
  }

  @action
  deleteRating() {
    const existing = this.ratingRecord;
    if (!existing) {
      return;
    }
    const [, fail] = this.refreshOnSuccess();
    existing.deleteRecord().then(() => {
      this.userRating = 0;
      this.router.refresh();
    }, fail);
  }

  @action
  deleteComment(comment) {
    const [done, fail] = this.refreshOnSuccess();
    comment.deleteRecord().then(done, fail);
  }

  @action
  saveComment(comment, newCommentText) {
    const [done, fail] = this.refreshOnSuccess();
    comment.set('comment', newCommentText);
    comment.saveRecord().then(done, fail);
  }
}
