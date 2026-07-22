function RatingStars({ rating, reviews }) {
  const roundedRating = Math.round(rating)

  return (
    <div className="rating-stars" aria-label={`${rating} out of 5 stars`}>
      <span>
        {Array.from({ length: 5 }, (_, index) => (
          <b key={index} className={index < roundedRating ? 'filled' : ''}>&#9733;</b>
        ))}
      </span>
      {reviews !== undefined && <small>{reviews} reviews</small>}
    </div>
  )
}

export default RatingStars
