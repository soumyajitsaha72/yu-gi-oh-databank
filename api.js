export const getCards = async (num=20,offset=0) => {
    const res = await axios.get("https://db.ygoprodeck.com/api/v7/cardinfo.php?num="+num+"&offset="+offset);
    return res.data.data
}