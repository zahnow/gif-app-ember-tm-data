import Model from '@coschedule/tm-data-client/model';

const attributes = [
  'id',
  'gif_id',
  'user_id',
  'rating',
  'created_at',
  'updated_at',
];

const Rating = Model.extend({});

// Maps to the server rest route /api/ratings (api_endpoint + table).
Rating.table = 'ratings';
Rating.attributes = attributes;

export default Rating;
