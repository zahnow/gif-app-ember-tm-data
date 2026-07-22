import Route from '@ember/routing/route';

export default class HomeRoute extends Route {
  async model() {
    let response = await fetch('/api/gifs', {
      credentials: 'include',
    });
    let json = await response.json();
    let gifs = json.data || [];

    return {
      gifs,
    };
  }
}
