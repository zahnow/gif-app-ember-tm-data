import Model from '@coschedule/tm-data-client/model';

const attributes = [
  'id',
  'gif_id',
  'user_id',
  'comment',
  'user_name',
  'created_at',
  'updated_at',
];

const Comment = Model.extend({});

// Maps to the server rest route /api/comments (api_endpoint + table).
Comment.table = 'comments';
Comment.attributes = attributes;

export default Comment;
