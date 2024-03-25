import { uploadFilesImageService } from "./src/services/product.service"

const data = [
  {
    id: 1,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710319981367_image_1.webp\n',
    model: null,
    product_id: 1
  },
  {
    id: 2,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710319981391_image_2.webp\n',
    model: null,
    product_id: 1
  },
  {
    id: 3,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710319981508_image_3.webp\n',
    model: null,
    product_id: 1
  },
  {
    id: 4,
    color_id: 26,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710582418036_image_168595948486abb5dd7de3cf947ea36996bb09afa8_wk_shein.webp',
    model: null,
    product_id: 1
  },
  {
    id: 5,
    color_id: 26,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710582883985_image_1685959488dd7702ea2f8247350dc365ce9c2583ea_wk_shein.webp',
    model: null,
    product_id: 1
  },
  {
    id: 6,
    color_id: 26,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710582883999_image_16859594866b568bb2749e23ed3ddba2eb8b5ef86d_wk_shein.webp',
    model: null,
    product_id: 1
  },
  {
    id: 7,
    color_id: 26,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710582884017_image_168595948486abb5dd7de3cf947ea36996bb09afa8_wk_shein.webp',
    model: null,
    product_id: 1
  },
  {
    id: 8,
    color_id: 8,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710585028370_image_1672884480b871535baba22b69298e36eee592a936_wk_shein.webp',
    model: null,
    product_id: 2
  },
  {
    id: 9,
    color_id: 8,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710585028372_image_1675391158cc6fccbe53413b86178a3c5b4cc337d0_wk_shein.webp',
    model: null,
    product_id: 2
  },
  {
    id: 10,
    color_id: 8,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1710585028388_image_1675391157508a1632439ffe118cdd5734ef5891ca_wk_shein.webp',
    model: null,
    product_id: 2
  },
  {
    id: 11,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093829491_image_1701167536fb04953e3b4732c26eb87483fa3e278a_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 12,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093829498_image_17011675323d64bab0aaff5e16065bea06c4f59916_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 13,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093829569_image_a%C3%8C%C2%81o%20khoa%C3%8C%C2%81c.webp',
    model: null,
    product_id: 3
  },
  {
    id: 14,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093838423_image_17011675323d64bab0aaff5e16065bea06c4f59916_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 15,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093838422_image_1701167536fb04953e3b4732c26eb87483fa3e278a_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 16,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093838436_image_a%C3%8C%C2%81o%20khoa%C3%8C%C2%81c.webp',
    model: null,
    product_id: 3
  },
  {
    id: 17,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093841525_image_17011675323d64bab0aaff5e16065bea06c4f59916_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 18,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093841535_image_a%C3%8C%C2%81o%20khoa%C3%8C%C2%81c.webp',
    model: null,
    product_id: 3
  },
  {
    id: 19,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093841523_image_1701167536fb04953e3b4732c26eb87483fa3e278a_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 20,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093843898_image_17011675323d64bab0aaff5e16065bea06c4f59916_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 21,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093843896_image_1701167536fb04953e3b4732c26eb87483fa3e278a_wk_shein_thumbnail_900x.webp',
    model: null,
    product_id: 3
  },
  {
    id: 22,
    color_id: 25,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711093843914_image_a%C3%8C%C2%81o%20khoa%C3%8C%C2%81c.webp',
    model: null,
    product_id: 3
  },
  {
    id: 23,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094410272_image_1665366386592ffb66a377932f6c8ab317da68382a_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 24,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094410275_image_166536639836d433aef3fa2171b333bd8c3fc15ede_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 25,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094410298_image_16653663888002ceb087118af512dd62a5127e7505_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 26,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094416139_image_16653663888002ceb087118af512dd62a5127e7505_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 27,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094416119_image_1665366386592ffb66a377932f6c8ab317da68382a_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 28,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094416122_image_166536639836d433aef3fa2171b333bd8c3fc15ede_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 29,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094420523_image_1665366386592ffb66a377932f6c8ab317da68382a_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 30,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094420539_image_16653663888002ceb087118af512dd62a5127e7505_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 31,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094420526_image_166536639836d433aef3fa2171b333bd8c3fc15ede_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 32,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094424675_image_166536639836d433aef3fa2171b333bd8c3fc15ede_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 33,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094424701_image_16653663888002ceb087118af512dd62a5127e7505_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 34,
    color_id: 20,
    image:
      'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094424672_image_1665366386592ffb66a377932f6c8ab317da68382a_wk_shein.webp',
    model: null,
    product_id: 4
  },
  {
    id: 35,
    color_id: 2,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094701823_image_1b.png',
    model: null,
    product_id: 5
  },
  {
    id: 36,
    color_id: 2,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711094701826_image_1a.png',
    model: null,
    product_id: 5
  },
  {
    id: 37,
    color_id: 10,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711095441799_image_1b.png',
    model: null,
    product_id: 6
  },
  {
    id: 38,
    color_id: 10,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711095441800_image_1a.png',
    model: null,
    product_id: 6
  },
  {
    id: 39,
    color_id: 2,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711095479147_image_1c.png',
    model: null,
    product_id: 6
  },
  {
    id: 40,
    color_id: 25,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711096094382_image_1b.png',
    model: null,
    product_id: 7
  },
  {
    id: 41,
    color_id: 25,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711096094383_image_1a.png',
    model: null,
    product_id: 7
  },
  {
    id: 42,
    color_id: 3,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711097210575_image_1b.png',
    model: null,
    product_id: 8
  },
  {
    id: 43,
    color_id: 3,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711097210577_image_1a.png',
    model: null,
    product_id: 8
  },
  {
    id: 44,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711097720869_image_1a.png',
    model: null,
    product_id: 9
  },
  {
    id: 45,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711098091038_image_1c.png',
    model: null,
    product_id: 9
  },
  {
    id: 46,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711098091037_image_1b.png',
    model: null,
    product_id: 9
  },
  {
    id: 47,
    color_id: 4,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711100379826_image_1c.png',
    model: null,
    product_id: 10
  },
  {
    id: 48,
    color_id: 4,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711100379891_image_1a.png',
    model: null,
    product_id: 10
  },
  {
    id: 49,
    color_id: 4,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711100379834_image_1b.png',
    model: null,
    product_id: 10
  },
  {
    id: 50,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711100784491_image_1a.png',
    model: null,
    product_id: 11
  },
  {
    id: 51,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711100784494_image_1b.png',
    model: null,
    product_id: 11
  },
  {
    id: 52,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711105268495_image_1a.png',
    model: null,
    product_id: 12
  },
  {
    id: 53,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711105268525_image_1c.png',
    model: null,
    product_id: 12
  },
  {
    id: 54,
    color_id: 1,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711105268506_image_1b.png',
    model: null,
    product_id: 12
  },
  {
    id: 55,
    color_id: 4,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711108763455_image_1b.png',
    model: null,
    product_id: 13
  },
  {
    id: 56,
    color_id: 4,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711108763459_image_1a.png',
    model: null,
    product_id: 13
  },
  {
    id: 57,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711353306354_image_1c.png',
    model: null,
    product_id: 14
  },
  {
    id: 58,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711353306361_image_1b.png',
    model: null,
    product_id: 14
  },
  {
    id: 59,
    color_id: 8,
    image: 'https://fashionfushion.s3.ap-southeast-1.amazonaws.com/product/1711353306409_image_1a.png',
    model: null,
    product_id: 14
  }
]
const upload = async () => {
    await Promise.all(data.map(async(data: any) => {
        await uploadFilesImageService([data.id.toString()], [data.image])
    }))
}
upload()