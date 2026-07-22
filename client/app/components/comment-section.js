import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { inject as service } from '@ember/service';

export default class CommentSectionComponent extends Component {
  @service router;
  @service session;
  @service('tm-data') tmData;

  @tracked newComment = '';

  @action
  updateComment(event) {
    this.newComment = event.target.value;
  }

  @action
  submitComment() {
    if (this.newComment.trim() === '') {
      return; // Prevent empty comments
    }

    const gifId = this.args.gifId;
    const comment = this.newComment;

    // tm-data records are self-referential thenables, so use jQuery-deferred
    // `.then(done, fail)` callbacks rather than await (which never settles).
    const record = this.tmData
      .get('Comment')
      .createRecord({ gif_id: gifId, comment });

    record.saveRecord().then(
      () => {
        this.newComment = '';
        this.router.refresh();
      },
      (error) => {
        console.error('Error adding comment:', error);
        alert('Failed to add comment. Please try again.');
      },
    );
  }
}
