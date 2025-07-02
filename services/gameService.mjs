import Game from "../models/Game.mjs";
import "../models/Category.mjs";
import "../models/Review.mjs";
import AppError from "../utils/appError.mjs";

export const fetchGames = async (filters) => {
  const query = {};
  if (filters.genre)
    query.genre = { $regex: `^${filters.genre}$`, $options: "i" };
  if (filters.platform)
    query.platform = { $regex: `^${filters.platform}$`, $options: "i" };
  if (filters.title) query.title = { $regex: filters.title, $options: "i" };
  if (filters.minPrice || filters.maxPrice) {
    query.price = {};
    if (filters.minPrice) query.price.$gte = parseFloat(filters.minPrice);
    if (filters.maxPrice) query.price.$lte = parseFloat(filters.maxPrice);
  }

  const limit = 6;

  const page = filters.page || 1;
  const totalGames = await Game.countDocuments(query);
  const skip = (page - 1) * limit;

  // Sorting logic
  let sort = {};
  switch (filters.sort) {
    case "price_asc":
      sort = { price: 1 };
      break;
    case "price_desc":
      sort = { price: -1 };
      break;
    case "title_asc":
      sort = { title: 1 };
      break;
    case "title_desc":
      sort = { title: -1 };
      break;
    case "platform_asc":
      sort = { platform: 1 };
      break;
    case "platform_desc":
      sort = { platform: -1 };
      break;
    default:
      sort = {};
  }

  if (totalGames === 0) {
    return {
      total: 0,
      page,
      pageSize: limit,
      games: [],
    };
  }

  if (page > Math.ceil(totalGames / limit))
    return {
      total: totalGames,
      page,
      pageSize: limit,
      games: [],
    };

  const games = await Game.find(query)
    .populate("category")
    .sort(sort)
    .skip(skip)
    .limit(limit);

  return {
    total: totalGames,
    page,
    pageSize: limit,
    games: games.map((game) => ({
      ID: game._id,
      title: game.title,
      platform: game.platform,
      price: game.price,
      genre: game.genre,
      category: game.category?.name || null,
      coverImage: game.coverImage,
      description: game.description,
    })),
  };
};

export const fetchGameById = async (id) => {
  const game = await Game.findById(id).populate("category").populate("reviews");

  return !game
    ? null
    : {
        ID: game._id,
        title: game.title,
        platform: game.platform,
        price: game.price,
        genre: game.genre,
        category: game.category?.name || null,
        coverImage: game.coverImage,
        description: game.description,
        reviews: game.reviews || [],
      };
};

export const createGame = async (data) => {
  const game = new Game(data);
  return await game.save();
};

export const updateGame = async (id, data) => {
  return await Game.findByIdAndUpdate(id, data, { new: true });
};

export const deleteGame = async (id) => {
  return await Game.findByIdAndDelete(id);
};
