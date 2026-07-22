import Route from '@ember/routing/route';
import { service } from '@ember/service';

export default class GifRoute extends Route {
  @service session;
  @service('tm-data') tmData;

  async model(params) {
    try {
      let gifResponse = await fetch(`/api/gifs/${params.gif_id}`, {
        credentials: 'include',
      });

      if (!gifResponse.ok) {
        throw new Error(`HTTP error. status: ${gifResponse.status}`);
      }

      let gif = await gifResponse.json();

      // `find({...})` returns a live tm-data record array that populates
      // asynchronously. These are intentionally NOT awaited: tm-data records
      // are self-referential thenables that never settle under native await.
      // The templates render them reactively as they load, and mutations
      // trigger a route refresh.
      return {
        gif_id: params.gif_id,
        gif,
        comments: this.tmData.get('Comment').find({ gif_id: params.gif_id }),
        ratings: this.tmData.get('Rating').find({ gif_id: params.gif_id }),
      };
    } catch (error) {
      console.error('Error fetching gif:', error);
      throw error;
    }
  }
}
